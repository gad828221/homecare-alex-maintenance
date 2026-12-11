// /api/ads-ingest — يستقبل أرقام جوجل اليومية من سكربت Google Ads ويحفظها في قاعدة البيانات.
// المصادقة: هيدر x-ads-token مطابق للمفتاح في ads_ingest_secret (أو متغير البيئة ADS_INGEST_TOKEN).
// الحفظ: استبدال كامل لأيام الرسالة (تكرار التشغيل آمن) + سطر في ads_ingest_log.
// ممنوع تمامًا أي تعديل على الحملات أو الميزانية أو المزايدة أو إعدادات الدفع: الدالة بتكتب أرقام بس.

type RequestLike = {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  json: (body: unknown) => void;
};

const SUPABASE_URL = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
const DEFAULT_ACCOUNT = '702-619-8256';
const CATEGORIES = ['washer', 'fridge', 'heater', 'stove', 'other'];

const respond = (res: ResponseLike, code: number, body: unknown) => res.status(code).json(body);
const header = (req: RequestLike, name: string) => {
  const value = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
};

const supabase = async (path: string, init: RequestInit = {}) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${text}`);
  return data;
};

const isDay = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

const num = (value: unknown, max = 100000000) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(parsed, max);
};

const int = (value: unknown) => Math.round(num(value, 100000000));

type HourRow = { hour: number; category: string; clicks: number; impressions: number; cost: number };
type ConversionRow = { action_name: string; conversions: number };
type DayPayload = { day: string; hours: HourRow[]; conversions: ConversionRow[]; notes: string[] };

const readBody = (req: RequestLike): any => {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
};

const parseDays = (raw: any): DayPayload[] => {
  const days = Array.isArray(raw?.days) ? raw.days.slice(0, 31) : [];
  const parsed: DayPayload[] = [];
  for (const entry of days) {
    if (!entry || !isDay(entry.day)) continue;
    const hours: HourRow[] = [];
    for (const row of Array.isArray(entry.hours) ? entry.hours : []) {
      const hour = Math.round(num(row?.hour, 23));
      const category = CATEGORIES.includes(String(row?.category)) ? String(row.category) : 'other';
      const clicks = int(row?.clicks);
      const impressions = int(row?.impressions);
      const cost = Math.round(num(row?.cost) * 100) / 100;
      if (clicks === 0 && impressions === 0 && cost === 0) continue;
      hours.push({ hour, category, clicks, impressions, cost });
    }
    const conversions: ConversionRow[] = [];
    for (const row of Array.isArray(entry.conversions) ? entry.conversions : []) {
      const action = String(row?.action_name || '').trim().slice(0, 120);
      if (!action) continue;
      conversions.push({ action_name: action, conversions: Math.round(num(row?.conversions) * 100) / 100 });
    }
    const notes = (Array.isArray(entry.notes) ? entry.notes : [])
      .map((note: unknown) => String(note || '').trim().slice(0, 300))
      .filter(Boolean)
      .slice(0, 10);
    parsed.push({ day: entry.day, hours, conversions, notes });
  }
  return parsed;
};

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method !== 'POST') {
    respond(res, 200, { ok: true, endpoint: 'ads-ingest', method: 'POST only' });
    return;
  }
  if (!SUPABASE_KEY) {
    respond(res, 500, { ok: false, error: 'server_key_missing' });
    return;
  }

  const token = header(req, 'x-ads-token');
  if (!token) {
    respond(res, 401, { ok: false, error: 'missing_token' });
    return;
  }

  try {
    const envToken = process.env.ADS_INGEST_TOKEN || '';
    let expected = envToken;
    if (!expected) {
      const rows = await supabase('ads_ingest_secret?id=eq.1&select=token');
      expected = Array.isArray(rows) && rows[0] ? String(rows[0].token || '') : '';
    }
    if (!expected || expected !== token) {
      respond(res, 403, { ok: false, error: 'bad_token' });
      return;
    }

    const body = readBody(req);
    const accountId = String(body?.account_id || DEFAULT_ACCOUNT).slice(0, 32);
    const days = parseDays(body);
    if (days.length === 0) {
      respond(res, 400, { ok: false, error: 'no_days' });
      return;
    }

    let written = 0;
    for (const day of days) {
      await supabase(
        `ads_clicks_hourly?day=eq.${day.day}&account_id=eq.${encodeURIComponent(accountId)}`,
        { method: 'DELETE', headers: { Prefer: 'return=minimal' } },
      );
      await supabase(
        `ads_conversions_daily?day=eq.${day.day}&account_id=eq.${encodeURIComponent(accountId)}`,
        { method: 'DELETE', headers: { Prefer: 'return=minimal' } },
      );
      await supabase(
        `ads_daily_notes?day=eq.${day.day}&account_id=eq.${encodeURIComponent(accountId)}`,
        { method: 'DELETE', headers: { Prefer: 'return=minimal' } },
      );

      if (day.hours.length) {
        const rows = day.hours.map(row => ({
          day: day.day,
          account_id: accountId,
          hour: row.hour,
          category: row.category,
          clicks: row.clicks,
          impressions: row.impressions,
          cost: row.cost,
          updated_at: new Date().toISOString(),
        }));
        await supabase('ads_clicks_hourly', {
          method: 'POST',
          headers: { Prefer: 'return=minimal,resolution=merge-duplicates' },
          body: JSON.stringify(rows),
        });
        written += rows.length;
      }
      if (day.conversions.length) {
        const rows = day.conversions.map(row => ({
          day: day.day,
          account_id: accountId,
          action_name: row.action_name,
          conversions: row.conversions,
          updated_at: new Date().toISOString(),
        }));
        await supabase('ads_conversions_daily', {
          method: 'POST',
          headers: { Prefer: 'return=minimal,resolution=merge-duplicates' },
          body: JSON.stringify(rows),
        });
        written += rows.length;
      }
      if (day.notes.length) {
        const rows = day.notes.map(note => ({
          day: day.day,
          account_id: accountId,
          note,
          updated_at: new Date().toISOString(),
        }));
        await supabase('ads_daily_notes', {
          method: 'POST',
          headers: { Prefer: 'return=minimal,resolution=merge-duplicates' },
          body: JSON.stringify(rows),
        });
        written += rows.length;
      }
    }

    const sorted = days.map(day => day.day).sort();
    await supabase('ads_ingest_log', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        account_id: accountId,
        day_from: sorted[0],
        day_to: sorted[sorted.length - 1],
        rows_written: written,
        source: String(body?.source || 'google_script').slice(0, 40),
      }),
    });

    respond(res, 200, { ok: true, days: days.length, rows: written });
  } catch (error: any) {
    respond(res, 500, { ok: false, error: String(error?.message || error).slice(0, 300) });
  }
}
