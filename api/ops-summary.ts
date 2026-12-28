// ملخص كل ٤ ساعات: حاجتين بس — أوردرات خلصت ولسه محتاجة تحصيل، وزيارات النهاردة اللي لسه ما اتعملتش.
// الشغل بيتم عند العميل في البيت، فمفيش «جاهز للاستلام» هنا.
type RequestLike = {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
};

type ResponseLike = { status: (code: number) => ResponseLike; json: (body: unknown) => void };

const SUPABASE_URL = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID || '9abc8506-3935-44a8-b044-3117e77d26dc';
const ONESIGNAL_KEY = process.env.ONESIGNAL_API_KEY || process.env.ONESIGNAL_REST_API_KEY || process.env.REST_API_KEY || '';
// صفوف التدقيق مستثناة من شريط الإشعارات، فالملخص الآلي ما يزحمش القائمة اليومية.
const SUMMARY_ACTION = 'تدقيق: ملخص كل ٤ ساعات';
const COLLECTION_MARKER = '[COLLECTION_MANUAL_CLOSED]';
const OPEN_VISIT_STATUSES = new Set(['pending', 'in-progress', 'in_progress', 'deferred']);

const respond = (res: ResponseLike, code: number, body: unknown) => res.status(code).json(body);
const header = (req: RequestLike, name: string) => {
  const value = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
};

const supabase = async (path: string, init: RequestInit = {}) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${JSON.stringify(data)}`);
  return data;
};

const cairoDate = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
};
const cairoDayOf = (value: any) => {
  const date = new Date(value || 0);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
};
const money = (value: number) => `${Number(value || 0).toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`;
const followUpDateOf = (adminNotes: any) => {
  const match = String(adminNotes || '').match(/\[بيانات المتابعة:\s*(\{.*?\})\]/);
  if (!match) return '';
  try { return String(JSON.parse(match[1])?.followUpDate || ''); } catch { return ''; }
};

const sendPush = async (title: string, message: string, data: Record<string, string>) => {
  if (!ONESIGNAL_KEY) return { ok: false, skipped: true };
  const response = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { Authorization: `Key ${ONESIGNAL_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: ONESIGNAL_APP_ID,
      target_channel: 'push',
      filters: [
        { field: 'tag', key: 'role', relation: '=', value: 'admin' },
        { operator: 'OR' },
        { field: 'tag', key: 'role', relation: '=', value: 'manager' },
      ],
      headings: { en: title, ar: title },
      contents: { en: message, ar: message },
      data,
      url: 'https://www.maintenanceguide.life/orders?source=pwa',
      ttl: 14400,
      priority: 10,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`OneSignal ${response.status}: ${JSON.stringify(result)}`);
  return { ok: true, id: (result as any)?.id || null };
};

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method && req.method !== 'GET') return respond(res, 405, { error: 'Method not allowed' });
  const configuredSecret = process.env.CRON_SECRET;
  const cronHeader = header(req, 'x-vercel-cron');
  const authHeader = header(req, 'authorization');
  if (configuredSecret && authHeader !== `Bearer ${configuredSecret}`) return respond(res, 401, { error: 'Unauthorized' });
  if (!configuredSecret && cronHeader !== '1') return respond(res, 401, { error: 'Cron access only' });
  if (!SUPABASE_KEY) return respond(res, 500, { error: 'Supabase server key is not configured' });

  try {
    const today = cairoDate();
    // قراءة مستهدفة بدل سحب كل الأوردرات بملاحظاتها ٤ مرات في اليوم:
    // (١) أوردرات خلصت ولسه متحصّلتش، (٢) زيارات النهاردة اللي لسه ما اتعملتش (بالتسجيل أو بموعد المتابعة).
    const openStatuses = 'in.(pending,in-progress,in_progress,deferred)';
    const [collectionRows, todayVisitRows, followUpRows] = await Promise.all([
      supabase('orders?select=id,total_amount,technician_note,is_paid,status&deleted_at=is.null&status=in.(completed,inspected)&or=(is_paid.is.null,is_paid.neq.true)'),
      supabase(`orders?select=id,status,created_at,admin_notes&deleted_at=is.null&status=${openStatuses}&created_at=gte.${today}T00:00:00`),
      supabase(`orders?select=id,status,created_at,admin_notes&deleted_at=is.null&status=${openStatuses}&admin_notes=like.*${today}*`),
    ]);
    const collectionPending = (Array.isArray(collectionRows) ? collectionRows : []).filter((order: any) => {
      const closedManually = String(order.technician_note || '').includes(COLLECTION_MARKER);
      return order.is_paid !== true && String(order.is_paid || '').toLowerCase() !== 'true' && !closedManually;
    });
    const visitRowsById = new Map<string, any>();
    [...(Array.isArray(todayVisitRows) ? todayVisitRows : []), ...(Array.isArray(followUpRows) ? followUpRows : [])].forEach((row: any) => {
      if (row?.id !== undefined && row?.id !== null) visitRowsById.set(String(row.id), row);
    });
    const visitsPending = [...visitRowsById.values()].filter((order: any) => {
      if (!OPEN_VISIT_STATUSES.has(String(order.status || '').toLowerCase())) return false;
      return cairoDayOf(order.created_at) === today || followUpDateOf(order.admin_notes) === today;
    });
    const collectionAmount = collectionPending.reduce((sum: number, order: any) => sum + (Number(order.total_amount) || 0), 0);
    const summaryKey = `${today}:${new Date().getHours()}`;
    const title = 'ملخص كل ٤ ساعات';
    const message = `خلصت ولسه محتاجة تحصيل: ${collectionPending.length} أوردر (${money(collectionAmount)})\nزيارات النهاردة اللي لسه ما اتعملتش: ${visitsPending.length} أوردر`;
    let pushOk = false;
    let pushError = '';
    try {
      const result = await sendPush(title, message, {
        focus: 'orders',
        summary_key: summaryKey,
        collection_pending: String(collectionPending.length),
        visits_pending: String(visitsPending.length),
      });
      pushOk = Boolean((result as any).ok);
      if (!pushOk) pushError = 'push_skipped';
    } catch (error) {
      pushError = error instanceof Error ? error.message : 'Push failed';
    }
    await supabase('notifications', {
      method: 'POST',
      body: JSON.stringify({ action: SUMMARY_ACTION, details: JSON.stringify({ summary_key: summaryKey, collection_pending: collectionPending.length, collection_amount: collectionAmount, visits_pending: visitsPending.length, push_ok: pushOk, push_error: pushError, created_at: new Date().toISOString() }), user_name: 'النظام الآلي', created_at: new Date().toISOString() }),
    });
    return respond(res, 200, { ok: true, summaryKey, collectionPending: collectionPending.length, collectionAmount, visitsPending: visitsPending.length, pushOk, pushError });
  } catch (error) {
    console.error('Ops summary failed:', error);
    return respond(res, 500, { error: 'Ops summary failed' });
  }
}

export const config = { maxDuration: 60 };
