// /api/ga4-ingest — يستقبل أرقام Google Analytics 4 اليومية من Apps Script ويحفظها في ga4_daily_metrics.
// المصادقة: نفس هيدر x-ads-ingest الموجود: x-ads-token مطابق لمتغير البيئة ADS_INGEST_TOKEN أو لجدول ads_ingest_secret.
// الحفظ: upsert بمفتاح (day, source_medium, landing_page) — تكرار التشغيل آمن ومش بيكرر صفوف.
// ممنوع أي تعديل على الحملات أو الميزانية أو إعدادات الدفع: الدالة بتكتب أرقام تحليلات بس.
//
// حالة السحب المباشر (service account) — متوقف مؤقتًا:
//   المشروع: leafy-guide-456100-e6 (My First Project، مالكه mustafagad117@gmail.com)
//   الحساب: ga4-daily-pull@leafy-guide-456100-e6.iam.gserviceaccount.com (Enabled)
//   Analytics Data API: مفعّل على نفس المشروع
//   **لسه مش مضاف كـ Viewer على property G-KZCN8MVTLL** — عشان كده السحب المباشر مش شغّال،
//   والطريق الشغّال حاليًا هو Apps Script بيبعت على /api/ga4-ingest.
//   مفيش مفتاح ولا سر في الريبو: أي مفتاح بيتحط في متغير بيئة على Vercel بس.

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
const dim = (value: unknown, fallback: string) => {
  const text = String(value ?? '').trim().slice(0, 200);
  return text || fallback;
};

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

type MetricRow = {
  day: string;
  source_medium: string;
  landing_page: string;
  sessions: number;
  total_users: number;
  avg_engagement_seconds: number;
  call_click: number;
  whatsapp_click: number;
  booking: number;
};

const parseDays = (raw: any): MetricRow[] => {
  const days = Array.isArray(raw?.days) ? raw.days.slice(0, 31) : [];
  const rows: MetricRow[] = [];
  for (const entry of days) {
    if (!entry || !isDay(entry.day)) continue;
    const list = Array.isArray(entry.rows) ? entry.rows.slice(0, 500) : [];
    for (const row of list) {
      rows.push({
        day: entry.day,
        source_medium: dim(row?.source_medium, '(not set)'),
        landing_page: dim(row?.landing_page, '(not set)'),
        sessions: int(row?.sessions),
        total_users: int(row?.total_users),
        avg_engagement_seconds: Math.round(num(row?.avg_engagement_seconds) * 100) / 100,
        call_click: int(row?.call_click),
        whatsapp_click: int(row?.whatsapp_click),
        booking: int(row?.booking),
      });
    }
  }
  return rows;
};

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method !== 'POST') {
    respond(res, 200, { ok: true, endpoint: 'ga4-ingest', method: 'POST only' });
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
    const rows = parseDays(body);
    if (rows.length === 0) {
      respond(res, 400, { ok: false, error: 'no_rows' });
      return;
    }

    const now = new Date().toISOString();
    const payload = rows.map(row => ({ ...row, updated_at: now }));
    await supabase('ga4_daily_metrics?on_conflict=day,source_medium,landing_page', {
      method: 'POST',
      headers: { Prefer: 'return=minimal,resolution=merge-duplicates' },
      body: JSON.stringify(payload),
    });

    const days = Array.from(new Set(rows.map(row => row.day))).sort();
    respond(res, 200, {
      ok: true,
      days: days.length,
      rows: rows.length,
      day_from: days[0],
      day_to: days[days.length - 1],
      source: String(body?.source || 'ga4_apps_script').slice(0, 40),
    });
  } catch (error: any) {
    respond(res, 500, { ok: false, error: String(error?.message || error).slice(0, 300) });
  }
}
