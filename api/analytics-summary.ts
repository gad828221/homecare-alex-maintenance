import { createSign } from 'node:crypto';

type Request = { method?: string; headers?: Record<string, string | string[] | undefined>; query?: Record<string, string | string[] | undefined> };
type Response = { status(code: number): Response; json(body: unknown): unknown; setHeader(name: string, value: string): unknown };
const SUPABASE_URL = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const EVENTS = ['call_click', 'whatsapp_click', 'booking_submit'];
const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
const base64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && (() => {
  const t = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(t.getTime()) && t.toISOString().slice(0, 10) === value;
})();
const metric = (entry: any) => {
  const v = Number(entry?.value);
  if (!Number.isFinite(v) || v < 0) throw new Error('invalid_metric');
  return v;
};
let tokenCache: { token: string; until: number } | null = null;
async function readToken(email: string, privateKey: string) {
  const now = Math.floor(Date.now() / 1000);
  if (tokenCache && tokenCache.until > now + 60) return tokenCache.token;
  const unsigned = `${base64({ alg: 'RS256', typ: 'JWT' })}.${base64({ iss: email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 })}`;
  const assertion = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(privateKey, 'base64url')}`;
  const res = await fetch(TOKEN_URL, {
    method: 'POST', signal: AbortSignal.timeout(6500),
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!res.ok) throw new Error('google_auth_failed');
  const data = await res.json();
  if (typeof data?.access_token !== 'string' || typeof data?.expires_in !== 'number') throw new Error('google_auth_invalid');
  tokenCache = { token: data.access_token, until: now + data.expires_in };
  return tokenCache.token;
}

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ available: false });
  const authorization = req.headers?.authorization;
  if (typeof authorization !== 'string' || !/^Bearer [A-Za-z0-9._-]+$/.test(authorization)) return res.status(401).json({ available: false });
  const day = req.query?.day;
  if (!isDay(day)) return res.status(400).json({ available: false });
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  // Same server-side role check as the existing Ads-table read policy. No service-role fallback.
  if (!supabaseKey) return res.status(503).json({ available: false });
  try {
    const role = await fetch(`${SUPABASE_URL}/rest/v1/rpc/current_staff_role`, {
      method: 'POST', headers: { apikey: supabaseKey, Authorization: authorization, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(5000),
    });
    if (!role.ok || await role.json() !== 'admin') return res.status(403).json({ available: false });
    const property = process.env.MG_GA4_PROPERTY_ID || '';
    const stream = process.env.MG_GA4_WEB_STREAM_ID || '';
    const email = process.env.MG_GA4_CLIENT_EMAIL || '';
    const key = process.env.MG_GA4_PRIVATE_KEY?.replace(/\\n/g, '\n');
    if (!/^\d+$/.test(property) || !/^\d+$/.test(stream) || !email || !key) return res.status(503).json({ available: false });
    const token = await readToken(email, key);
    const streamFilter = { filter: { fieldName: 'streamId', stringFilter: { matchType: 'EXACT', value: stream } } };
    const run = async (params: object) => {
      const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, {
        method: 'POST', signal: AbortSignal.timeout(9500), headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ dateRanges: [{ startDate: day, endDate: day }], dimensionFilter: streamFilter, ...params }),
      });
      if (!r.ok) throw new Error('ga4_report_failed');
      const result = await r.json();
      // Google's reporting date must match the Ads comparison day. Never mix two zones.
      if (result?.metadata?.timeZone !== 'Africa/Cairo' || result.metadata.subjectToThresholding || result.metadata.samplingMetadatas?.length) throw new Error('ga4_report_not_comparable');
      return result;
    };
    const [overview, sources, events] = await Promise.all([
      run({ metrics: ['activeUsers', 'sessions', 'userEngagementDuration'].map(name => ({ name })) }),
      run({ dimensions: [{ name: 'sessionSourceMedium' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: '8' }),
      run({ dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: { andGroup: { expressions: [streamFilter, { filter: { fieldName: 'eventName', inListFilter: { values: EVENTS } } }] } } }),
    ]);
    const values = overview.rows?.[0]?.metricValues;
    const counts = Object.fromEntries(EVENTS.map(name => [name, 0]));
    for (const row of events.rows || []) {
      const name = row.dimensionValues?.[0]?.value;
      if (EVENTS.includes(name)) counts[name] = metric(row.metricValues?.[0]);
    }
    const sessions = values ? metric(values[1]) : 0;
    return res.status(200).json({ available: true, day, activeUsers: values ? metric(values[0]) : 0, sessions,
      engagementSecondsPerSession: sessions > 0 ? metric(values[2]) / sessions : null,
      sources: (sources.rows || []).map((row: any) => ({ source: String(row.dimensionValues?.[0]?.value || '(not set)'), sessions: metric(row.metricValues?.[0]) })), events: counts });
  } catch {
    // Never send Google OAuth/API payloads, private keys, or session data to visitors or logs.
    return res.status(503).json({ available: false });
  }
}
