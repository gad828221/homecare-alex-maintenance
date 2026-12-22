import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { cairoDayRange } from './InquiriesTab';

// تبويب «إعلانات جوجل»: نقرات جوجل بالساعة (٨ ص → ١٢ م) مقابل الأوردرات المسجلة في البرنامج.
// كل أرقام جوجل توصل أوتوماتيك من سكربت جوجل إلى /api/ads-ingest — مفيش إدخال يدوي في الصفحة.
// الجداول: ads_clicks_hourly / ads_conversions_daily / ads_daily_notes / ads_ingest_log (قراءة فقط، RLS).
// ممنوع منعًا باتًا أي تعديل على الحملات أو الميزانية أو المزايدة أو إعدادات الدفع من هنا.

const box = 'bg-slate-900 rounded-xl p-4 border border-slate-800';
const thCls = 'px-2 py-2 text-right text-[11px] font-black text-slate-400 whitespace-nowrap';
const tdCls = 'px-2 py-2 text-sm font-bold text-slate-200 whitespace-nowrap';
const btn = 'rounded-lg px-4 py-2 text-sm font-bold';

const WINDOW_START = 8;
const WINDOW_END = 24;

const CATEGORIES = [
  { id: 'washer', label: 'غسالات', devices: ['غسال'] },
  { id: 'fridge', label: 'ثلاجات', devices: ['تلاج', 'ثلاج'] },
  { id: 'heater', label: 'سخانات', devices: ['سخان'] },
  { id: 'stove', label: 'بوتاجازات', devices: ['بوتاجاز', 'بوتجاز'] },
];
const OTHER_LABEL = 'غير مصنّف';
const CATEGORY_LABEL: Record<string, string> = {
  washer: 'غسالات', fridge: 'ثلاجات', heater: 'سخانات', stove: 'بوتاجازات', other: OTHER_LABEL,
};
const ORDERED_CATEGORIES = ['washer', 'fridge', 'heater', 'stove', 'other'];

const cairoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const shiftDay = (day: string, delta: number) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
};
const isMissingTable = (message: string) => /relation|does not exist|schema cache/i.test(message || '');
const n0 = (v: unknown) => {
  const parsed = Number(v);
  return Number.isFinite(parsed) ? parsed : 0;
};
const fmt = (v: unknown, digits = 0) => {
  const parsed = Number(v);
  if (!Number.isFinite(parsed)) return '—';
  return parsed.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
};
const money = (v: unknown) => (Number.isFinite(Number(v)) ? `${fmt(Number(v), 2)} ج.م` : '—');
const dayLabel = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Intl.DateTimeFormat('ar-EG', { timeZone: 'UTC', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
    .format(new Date(Date.UTC(y, m - 1, d, 12)));
};
const shortDay = (day: string) => {
  const [, m, d] = day.split('-');
  return `${d}/${m}`;
};
const hourLabel = (hour: number) => {
  const suffix = hour < 12 ? 'ص' : 'م';
  const hh = hour % 12 === 0 ? 12 : hour % 12;
  return `${hh} ${suffix}`;
};
const cairoHour = (iso?: string | null) => {
  if (!iso) return -1;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', hour12: false }).formatToParts(new Date(iso));
  return Number(parts.find(p => p.type === 'hour')?.value || -1) % 24;
};
const clockOf = (iso?: string | null) => iso
  ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(iso))
  : '—';
const stampOf = (iso?: string | null) => iso
  ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(iso))
  : '—';

const normalize = (value: unknown) => String(value || '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
const deviceCategory = (device?: string | null) => {
  const text = normalize(device);
  if (!text) return 'other';
  if (text.includes('اطباق') || text.includes('صحون')) return 'other';
  for (const category of CATEGORIES) {
    if (category.devices.some(word => text.includes(word))) return category.id;
  }
  return 'other';
};

// بطاقات أرقام جوجل القديمة (نقرات الاتصال / واتساب / المكالمات) بقت أوتوماتيك من إجراءات التحويل.
const CONVERSION_CARDS = [
  { id: 'call_clicks', label: 'نقرات الاتصال', test: (name: string) => /واتس|whatsapp/i.test(name) === false && /اتصال|click.?to.?call/i.test(name) },
  { id: 'whatsapp', label: 'نقرات واتساب', test: (name: string) => /واتس|whatsapp/i.test(name) },
  { id: 'calls', label: 'المكالمات', test: (name: string) => /واتس|whatsapp|اتصال/i.test(name) === false && /مكالم|هاتف|phone|call/i.test(name) },
];

type Note = { kind: 'warn' | 'info' | 'good'; text: string };

export default function AdsComparisonTab({ userRole }: { userRole?: string | null }) {
  const canSee = userRole === 'admin';
  const [day, setDay] = useState(cairoToday());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tablesReady, setTablesReady] = useState(true);
  const [hourly, setHourly] = useState<any[]>([]);
  const [weekHourly, setWeekHourly] = useState<any[]>([]);
  const [conversions, setConversions] = useState<any[]>([]);
  const [weekConversions, setWeekConversions] = useState<any[]>([]);
  const [googleNotes, setGoogleNotes] = useState<any[]>([]);
  const [lastRun, setLastRun] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [weekOrders, setWeekOrders] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [weekInquiries, setWeekInquiries] = useState<any[]>([]);
  const [ga4Rows, setGa4Rows] = useState<any[]>([]);

  const range = useMemo(() => cairoDayRange(day), [day]);
  const weekStart = useMemo(() => shiftDay(day, -6), [day]);
  const weekRange = useMemo(() => cairoDayRange(weekStart), [weekStart]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [hourlyRes, weekRes, convRes, weekConvRes, notesRes, logRes, ordersRes, weekOrdersRes, inqRes, weekInqRes, ga4Res] = await Promise.all([
      supabase.from('ads_clicks_hourly').select('day,hour,category,clicks,impressions,cost').eq('day', day),
      supabase.from('ads_clicks_hourly').select('day,category,clicks,impressions,cost').gte('day', weekStart).lte('day', day),
      supabase.from('ads_conversions_daily').select('action_name,conversions').eq('day', day),
      supabase.from('ads_conversions_daily').select('day,action_name,conversions').gte('day', weekStart).lte('day', day),
      supabase.from('ads_daily_notes').select('note').eq('day', day),
      supabase.from('ads_ingest_log').select('created_at,day_to,rows_written,source').order('created_at', { ascending: false }).limit(1),
      supabase.from('orders').select('id,order_number,customer_name,device_type,created_at,status')
        .gte('created_at', range.startISO).lt('created_at', range.endISO).is('deleted_at', null).order('created_at', { ascending: true }),
      supabase.from('orders').select('id,device_type,created_at')
        .gte('created_at', weekRange.startISO).lt('created_at', range.endISO).is('deleted_at', null),
      supabase.from('inquiries').select('id,received_at,kind')
        .gte('received_at', range.startISO).lt('received_at', range.endISO),
      supabase.from('inquiries').select('id,received_at,kind')
        .gte('received_at', weekRange.startISO).lt('received_at', range.endISO),
      supabase.from('ga4_daily_metrics')
        .select('day,source_medium,landing_page,sessions,total_users,avg_engagement_seconds,call_click,whatsapp_click,booking')
        .gte('day', weekStart).lte('day', day).order('day', { ascending: false }),
    ]);

    const missing = [hourlyRes.error, convRes.error, notesRes.error, logRes.error].find(e => e && isMissingTable(e.message));
    setTablesReady(!missing);
    if (missing) setError('جداول بيانات جوجل لسه مش متفعّلة في قاعدة البيانات.');
    else if (ordersRes.error) setError(ordersRes.error.message);

    setHourly(Array.isArray(hourlyRes.data) ? hourlyRes.data : []);
    setWeekHourly(Array.isArray(weekRes.data) ? weekRes.data : []);
    setConversions(Array.isArray(convRes.data) ? convRes.data : []);
    setWeekConversions(Array.isArray(weekConvRes?.data) ? weekConvRes.data : []);
    setGoogleNotes(Array.isArray(notesRes.data) ? notesRes.data : []);
    setLastRun(Array.isArray(logRes.data) && logRes.data[0] ? logRes.data[0] : null);
    setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
    setWeekOrders(Array.isArray(weekOrdersRes.data) ? weekOrdersRes.data : []);
    setInquiries(Array.isArray(inqRes.data) ? inqRes.data : []);
    setWeekInquiries(Array.isArray(weekInqRes.data) ? weekInqRes.data : []);
    setGa4Rows(Array.isArray(ga4Res?.data) ? ga4Res.data : []);
    setLoading(false);
  }, [day, weekStart, range.startISO, range.endISO, weekRange.startISO]);

  useEffect(() => { if (canSee) void load(); }, [canSee, load]);

  const hasGoogle = hourly.length > 0 || conversions.length > 0;
  // فيه صفوف بالساعة جوه النافذة؟ لو لأ (بيانات يومية بس) بنعرض شرطة بدل صفر مضلل.
  const hasHourly = hourly.some(row => Number(row.hour) >= WINDOW_START && Number(row.hour) < WINDOW_END);
  const totalClicks = useMemo(() => hourly.reduce((sum, row) => sum + n0(row.clicks), 0), [hourly]);
  const totalCost = useMemo(() => hourly.reduce((sum, row) => sum + n0(row.cost), 0), [hourly]);
  const totalImpressions = useMemo(() => hourly.reduce((sum, row) => sum + n0(row.impressions), 0), [hourly]);

  const clicksByHour = useMemo(() => {
    const map: Record<number, number> = {};
    hourly.forEach(row => { const hour = Number(row.hour); map[hour] = (map[hour] || 0) + n0(row.clicks); });
    return map;
  }, [hourly]);

  const categoryStats = useMemo(() => {
    const map: Record<string, { clicks: number; cost: number; impressions: number }> = {};
    ORDERED_CATEGORIES.forEach(id => { map[id] = { clicks: 0, cost: 0, impressions: 0 }; });
    hourly.forEach(row => {
      const id = ORDERED_CATEGORIES.includes(String(row.category)) ? String(row.category) : 'other';
      map[id].clicks += n0(row.clicks);
      map[id].cost += n0(row.cost);
      map[id].impressions += n0(row.impressions);
    });
    return map;
  }, [hourly]);

  const ordersByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    ORDERED_CATEGORIES.forEach(id => { map[id] = 0; });
    orders.forEach(order => { const id = deviceCategory(order.device_type); map[id] = (map[id] || 0) + 1; });
    return map;
  }, [orders]);

  const ordersByHour = useMemo(() => {
    const map: Record<number, any[]> = {};
    orders.forEach(order => {
      const hour = cairoHour(order.created_at);
      if (hour < 0) return;
      if (!map[hour]) map[hour] = [];
      map[hour].push(order);
    });
    return map;
  }, [orders]);

  // «رقم خطأ» و«منافس» مش اتصالات عملاء حقيقية، فمش بيتحسبوا في عمود الاستفسارات.
  const EXCLUDED_INQUIRY_KINDS = ['wrong_number', 'competitor'];
  const isExcludedInquiry = (row: any) => EXCLUDED_INQUIRY_KINDS.includes(String(row.kind));
  const countedInquiries = useMemo(() => inquiries.filter(row => !isExcludedInquiry(row)), [inquiries]);
  const excludedInquiriesCount = inquiries.length - countedInquiries.length;

  // الاستفسارات بتتحسب بالساعة المسجلة لها (received_at) — نفس نافذة الأوردرات.
  const inquiriesByHour = useMemo(() => {
    const map: Record<number, number> = {};
    countedInquiries.forEach(row => {
      const hour = cairoHour(row.received_at);
      if (hour < 0) return;
      map[hour] = (map[hour] || 0) + 1;
    });
    return map;
  }, [countedInquiries]);

  const conversionValues = useMemo(() => {
    const claimed = new Set<string>();
    const values: Record<string, number | null> = { call_clicks: null, whatsapp: null, calls: null };
    for (const card of CONVERSION_CARDS) {
      const hit = conversions.find(row => !claimed.has(row.action_name) && card.test(String(row.action_name)));
      if (hit) { claimed.add(hit.action_name); values[card.id] = n0(hit.conversions); }
    }
    const unmatched = conversions.filter(row => !claimed.has(row.action_name));
    return { values, unmatched };
  }, [conversions]);

  const weekConversionValues = useMemo(() => {
    const values: Record<string, number | null> = { call_clicks: null, whatsapp: null, calls: null };
    const totals: Record<string, number> = {};
    for (const row of weekConversions) {
      const name = String(row?.action_name || '');
      if (!name) continue;
      totals[name] = (totals[name] || 0) + n0(row?.conversions);
    }
    const claimed = new Set<string>();
    for (const card of CONVERSION_CARDS) {
      const hit = Object.keys(totals).find(name => !claimed.has(name) && card.test(name));
      if (hit) { claimed.add(hit); values[card.id] = Math.round(totals[hit] * 100) / 100; }
    }
    return values;
  }, [weekConversions]);

  const weekRows = useMemo(() => {
    const days: { day: string; clicks: number; cost: number; orders: number; inquiries: number }[] = [];
    for (let index = 6; index >= 0; index -= 1) {
      const key = shiftDay(day, -index);
      const clicks = weekHourly.filter(row => String(row.day) === key).reduce((sum, row) => sum + n0(row.clicks), 0);
      const cost = weekHourly.filter(row => String(row.day) === key).reduce((sum, row) => sum + n0(row.cost), 0);
      const dayRange = cairoDayRange(key);
      const orderCount = weekOrders.filter(order => {
        const created = String(order.created_at || '');
        return created >= dayRange.startISO && created < dayRange.endISO;
      }).length;
      const inquiryCount = weekInquiries.filter(row => {
        if (EXCLUDED_INQUIRY_KINDS.includes(String(row.kind))) return false;
        const received = String(row.received_at || '');
        return received >= dayRange.startISO && received < dayRange.endISO;
      }).length;
      days.push({ day: key, clicks, cost, orders: orderCount, inquiries: inquiryCount });
    }
    return days;
  }, [day, weekHourly, weekOrders, weekInquiries]);

  const weekExcludedInquiries = useMemo(() => weekInquiries.filter(row => {
    if (!EXCLUDED_INQUIRY_KINDS.includes(String(row.kind))) return false;
    const received = String(row.received_at || '');
    return received >= weekRange.startISO && received < range.endISO;
  }).length, [weekInquiries, weekRange.startISO, range.endISO]);

  const weekTotals = useMemo(() => weekRows.reduce(
    (acc, row) => ({ clicks: acc.clicks + row.clicks, cost: acc.cost + row.cost, orders: acc.orders + row.orders, inquiries: acc.inquiries + row.inquiries }),
    { clicks: 0, cost: 0, orders: 0, inquiries: 0 },
  ), [weekRows]);

  const notes = useMemo<Note[]>(() => {
    const list: Note[] = [];
    if (loading) return list;
    if (!tablesReady) return list;
    if (!hasGoogle) {
      list.push({ kind: 'warn', text: 'مفيش بيانات من جوجل لسه لهذا اليوم. الأرقام بتوصل أوتوماتيك من الحساب، مش بتتكتب بإيد.' });
    } else {
      if (totalClicks === 0) list.push({ kind: 'info', text: 'مفيش نقرات من جوجل في هذا اليوم.' });
      if (totalClicks > 0) {
        const cpc = totalCost / totalClicks;
        const weekCpc = weekTotals.clicks > 0 ? weekTotals.cost / weekTotals.clicks : 0;
        const diff = weekCpc > 0 ? ((cpc - weekCpc) / weekCpc) * 100 : 0;
        list.push({
          kind: cpc > weekCpc * 1.3 ? 'warn' : 'info',
          text: `تكلفة النقرة ${money(cpc)}${weekCpc > 0 ? ` (متوسط الأسبوع ${money(weekCpc)}${diff > 0 ? ` — أعلى ${fmt(diff)}%` : ''})` : ''}.`,
        });
      }
      const busiest = ORDERED_CATEGORIES
        .map(id => ({ id, clicks: categoryStats[id].clicks }))
        .sort((a, b) => b.clicks - a.clicks)[0];
      if (busiest && busiest.clicks > 0) list.push({ kind: 'info', text: `أكتر فئة جابت نقرات: ${CATEGORY_LABEL[busiest.id]} (${fmt(busiest.clicks)} نقرة).` });
      ORDERED_CATEGORIES.forEach(id => {
        const clicks = categoryStats[id].clicks;
        const orderCount = ordersByCategory[id] || 0;
        if (clicks >= 3 && orderCount === 0) {
          list.push({ kind: 'warn', text: `${CATEGORY_LABEL[id]}: ${fmt(clicks)} نقرة من غير أي أوردر مسجل — محتاج مراجعة (كلمة، أو صفحة، أو سعر).` });
        }
        if (orderCount > 0 && clicks === 0) {
          list.push({ kind: 'info', text: `${CATEGORY_LABEL[id]}: فيه ${fmt(orderCount)} أوردر من غير نقرات إعلان في نفس اليوم.` });
        }
      });
      const ordersWithClicks = ORDERED_CATEGORIES.reduce((sum, id) => sum + (categoryStats[id].clicks > 0 ? (ordersByCategory[id] || 0) : 0), 0);
      if (totalClicks > 0 && ordersWithClicks === 0) list.push({ kind: 'warn', text: 'اليوم فيه نقرات ومفيش أوردر واحد مسجل — راجع المتابعة.' });
      if (totalCost > 0 && ordersWithClicks > 0) list.push({ kind: 'good', text: `تكلفة الأوردر النهارده ${money(totalCost / ordersWithClicks)}.` });
    }
    return list;
  }, [loading, tablesReady, hasGoogle, totalClicks, totalCost, categoryStats, ordersByCategory, weekTotals]);

  if (!canSee) return <div className={box}>هذا القسم لمدير النظام فقط.</div>;

  const hourlyRows = Array.from({ length: WINDOW_END - WINDOW_START }, (_, index) => WINDOW_START + index);
  const outsideWindow = orders.filter(order => {
    const hour = cairoHour(order.created_at);
    return hour >= 0 && (hour < WINDOW_START || hour >= WINDOW_END);
  });
  const outsideInquiries = countedInquiries.filter(row => {
    const hour = cairoHour(row.received_at);
    return hour >= 0 && (hour < WINDOW_START || hour >= WINDOW_END);
  });

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-white">إعلانات جوجل — النقرات مقابل الأوردرات</h2>
          <p className="mt-1 text-xs font-bold text-slate-400">{dayLabel(day)} · نقرات جوجل من {hourLabel(WINDOW_START)} لـ {hourLabel(WINDOW_END - 1)} · الأوردرات من البرنامج</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDay(shiftDay(day, -1))} className={`${btn} bg-slate-800 text-slate-200`}>اليوم السابق</button>
          <input type="date" className="max-w-[170px] rounded-lg bg-slate-950 border border-slate-700 text-white px-3 py-2 text-sm" value={day} onChange={event => setDay(event.target.value || cairoToday())} />
          <button type="button" onClick={() => setDay(shiftDay(day, 1))} className={`${btn} bg-slate-800 text-slate-200`}>اليوم التالي</button>
          <button type="button" onClick={() => setDay(cairoToday())} className={`${btn} bg-orange-600 text-white`}>اليوم</button>
        </div>
      </div>

      {loading && <div className={box}>جارٍ التحميل...</div>}
      {error && <div className={`${box} text-rose-300`}>{error}</div>}

      <div className={`${box} flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center gap-2">
          <span className={`inline-flex h-2.5 w-2.5 rounded-full ${hasGoogle ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span className="text-sm font-black text-white">
            {hasGoogle ? 'بيانات جوجل وصلت' : 'مفيش بيانات من جوجل لسه'}
          </span>
        </div>
        <span className="text-xs font-bold text-slate-400">
          آخر تحديث من جوجل: {lastRun?.created_at ? stampOf(lastRun.created_at) : 'لا يوجد'} · أوردرات اليوم: {loading ? '…' : fmt(orders.length)}
        </span>
      </div>

      {!hasGoogle && tablesReady && !loading && (
        <div className={`${box} border-amber-500/40 bg-amber-500/10`}>
          <h3 className="text-sm font-black text-amber-200">مفيش أرقام من جوجل لهذا اليوم</h3>
          <p className="mt-1 text-xs font-bold text-amber-100/80">
            الصفحة مش بتعرض أصفار مكان البيانات الناقصة. أرقام النقرات بتيجي أوتوماتيك من حساب جوجل بعد ما يتم ربط الحساب بالسكربت،
            والأوردرات تحت دي من البرنامج فعلًا.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CONVERSION_CARDS.map(card => {
          const value = conversionValues.values[card.id];
          const weekValue = weekConversionValues[card.id];
          return (
            <div key={card.id} className={box}>
              <p className="text-xs font-bold text-slate-400">{card.label}</p>
              <p className="mt-1 text-2xl font-black text-white">{value === null ? '—' : fmt(value, Number.isInteger(value) ? 0 : 2)}</p>
              <p className="mt-1 text-[10px] font-bold text-slate-500">
                {value !== null ? 'تلقائي من جوجل' : weekValue !== null ? `مش متحمّل لليوم ده — آخر ٧ أيام: ${fmt(weekValue)}` : 'لسه ماتحمّلش من الحساب'}
              </p>
            </div>
          );
        })}
        <div className={`${box} border-orange-500/40`}>
          <p className="text-xs font-bold text-slate-400">إجمالي النقرات</p>
          <p className="mt-1 text-2xl font-black text-orange-300">{hasGoogle ? fmt(totalClicks) : '—'}</p>
          <p className="mt-1 text-[10px] font-bold text-slate-500">{hasGoogle ? `${fmt(totalImpressions)} ظهور · ${money(totalCost)}` : 'مفيش بيانات'}</p>
        </div>
      </div>

      <p className="text-[11px] font-bold text-slate-500">
        ملاحظة: إجراءات التحويل «نقرة اتصال هاتفي» و«تواصل واتساب» متظبطة وشغالة في حساب إعلانات جوجل وبتحسب فعلًا،
        وأي بطاقة فوق بتظهر صفر أو شرطة دي مشكلة تحميل بيانات لليوم ده — مش إجراء تحويل ناقص.
      </p>

      {conversionValues.unmatched.length > 0 && (
        <div className={`${box} text-xs font-bold text-slate-300`}>
          إجراءات تحويل تانية في الحساب: {conversionValues.unmatched.map(row => `${row.action_name} (${fmt(row.conversions, 2)})`).join(' · ')}
        </div>
      )}

      {!loading && (<>
      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">الساعة بالساعة — من {hourLabel(WINDOW_START)} لـ {hourLabel(WINDOW_END - 1)}</h3>
        {hasGoogle && !hasHourly && (
          <p className="mb-2 text-[11px] font-bold text-amber-300">توزيع النقرات بالساعة لسه مش واصل — الأرقام اليومية موجودة تحت في جدول الفئات.</p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-slate-800">
                <th className={thCls}>الساعة</th>
                <th className={thCls}>نقرات جوجل</th>
                <th className={thCls}>أوردرات</th>
                <th className={thCls}>استفسارات</th>
                <th className={thCls}>الفرق</th>
                <th className={thCls}>الأوردرات المسجلة في الساعة</th>
              </tr>
            </thead>
            <tbody>
              {hourlyRows.map(hour => {
                const clicks = clicksByHour[hour] || 0;
                const hourOrders = ordersByHour[hour] || [];
                const diff = clicks - hourOrders.length;
                return (
                  <tr key={hour} className="border-b border-slate-800/60">
                    <td className={tdCls}>{hourLabel(hour)}</td>
                    <td className={`${tdCls} ${clicks > 0 ? 'text-orange-300' : 'text-slate-500'}`}>{hasHourly ? fmt(clicks) : '—'}</td>
                    <td className={`${tdCls} ${hourOrders.length > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>{fmt(hourOrders.length)}</td>
                    <td className={`${tdCls} ${(inquiriesByHour[hour] || 0) > 0 ? 'text-sky-300' : 'text-slate-500'}`}>{fmt(inquiriesByHour[hour] || 0)}</td>
                    <td className={`${tdCls} ${hasHourly && diff !== 0 ? 'text-amber-300' : 'text-slate-500'}`}>{hasHourly ? fmt(diff) : '—'}</td>
                    <td className="px-2 py-2 text-xs font-bold text-slate-300">
                      {hourOrders.length === 0 ? <span className="text-slate-600">—</span> : hourOrders.map(order => (
                        <span key={order.id} className="ml-2 inline-block whitespace-nowrap">
                          {clockOf(order.created_at)} · {String(order.customer_name || 'عميل').trim() || 'عميل'} · {String(order.device_type || 'جهاز').trim()}
                        </span>
                      ))}
                    </td>
                  </tr>
                );
              })}
              {(outsideWindow.length > 0 || outsideInquiries.length > 0) && (
                <tr className="border-b border-slate-800/60 bg-slate-950/60">
                  <td className={`${tdCls} text-white`}>خارج النافذة<br /><span className="text-[10px] font-bold text-slate-500">12 ص ← 8 ص</span></td>
                  <td className={`${tdCls} text-slate-500`}>—</td>
                  <td className={`${tdCls} text-emerald-300`}>{fmt(outsideWindow.length)}</td>
                  <td className={`${tdCls} ${outsideInquiries.length > 0 ? 'text-sky-300' : 'text-slate-500'}`}>{fmt(outsideInquiries.length)}</td>
                  <td className={`${tdCls} text-slate-500`}>—</td>
                  <td className="px-2 py-2 text-xs font-bold text-slate-300">
                    {outsideWindow.map(order => (
                      <span key={order.id} className="ml-2 inline-block whitespace-nowrap">
                        {clockOf(order.created_at)} · {String(order.customer_name || 'عميل').trim() || 'عميل'} · {String(order.device_type || 'جهاز').trim()}
                      </span>
                    ))}
                    {outsideInquiries.length > 0 && <span className="ml-2 inline-block whitespace-nowrap text-sky-300">{fmt(outsideInquiries.length)} استفسار خارج النافذة</span>}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-700">
                <td className={`${tdCls} text-white`}>الإجمالي</td>
                <td className={`${tdCls} text-orange-300`}>{hasGoogle ? fmt(totalClicks) : '—'}</td>
                <td className={`${tdCls} text-emerald-300`}>{fmt(orders.length)}</td>
                <td className={`${tdCls} text-sky-300`}>{fmt(countedInquiries.length)}</td>
                <td className={`${tdCls} text-amber-300`}>{hasGoogle ? fmt(totalClicks - orders.length) : '—'}</td>
                <td className="px-2 py-2 text-xs font-bold text-slate-400">{outsideWindow.length > 0 || outsideInquiries.length > 0 ? `صفوف الساعات + ${outsideWindow.length} أوردر و${outsideInquiries.length} استفسار خارج النافذة` : 'كل أوردرات واستفسارات اليوم جوّه نافذة الساعات'}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        {excludedInquiriesCount > 0 && (
          <p className="mt-2 text-[11px] font-bold text-slate-500">مستبعد: {fmt(excludedInquiriesCount)} استفسار نوعه «رقم خطأ» أو «منافس» — بيتسجل في تبويب الاستفسارات بس مش بيتحسب هنا.</p>
        )}
      </div>

      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">الفئات — نقرات جوجل مقابل أوردرات البرنامج</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-slate-800">
                <th className={thCls}>الفئة</th>
                <th className={thCls}>نقرات جوجل</th>
                <th className={thCls}>أوردرات</th>
                <th className={thCls}>التكلفة</th>
                <th className={thCls}>تكلفة النقرة</th>
                <th className={thCls}>تكلفة الأوردر</th>
              </tr>
            </thead>
            <tbody>
              {ORDERED_CATEGORIES.map(id => {
                const stats = categoryStats[id];
                const orderCount = ordersByCategory[id] || 0;
                const show = hasGoogle || orderCount > 0 || id !== 'other';
                if (!show) return null;
                const cpc = stats.clicks > 0 ? stats.cost / stats.clicks : null;
                const cpo = orderCount > 0 ? stats.cost / orderCount : null;
                return (
                  <tr key={id} className="border-b border-slate-800/60">
                    <td className={`${tdCls} ${id === 'other' ? 'text-slate-400' : 'text-white'}`}>{CATEGORY_LABEL[id]}</td>
                    <td className={`${tdCls} ${stats.clicks > 0 ? 'text-orange-300' : 'text-slate-500'}`}>{hasGoogle ? fmt(stats.clicks) : '—'}</td>
                    <td className={`${tdCls} ${orderCount > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>{fmt(orderCount)}</td>
                    <td className={tdCls}>{hasGoogle ? money(stats.cost) : '—'}</td>
                    <td className={tdCls}>{cpc === null ? '—' : money(cpc)}</td>
                    <td className={tdCls}>{cpo === null ? '—' : money(cpo)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-700">
                <td className={`${tdCls} text-white`}>الإجمالي</td>
                <td className={`${tdCls} text-orange-300`}>{hasGoogle ? fmt(totalClicks) : '—'}</td>
                <td className={`${tdCls} text-emerald-300`}>{fmt(orders.length)}</td>
                <td className={tdCls}>{hasGoogle ? money(totalCost) : '—'}</td>
                <td className={tdCls}>{totalClicks > 0 ? money(totalCost / totalClicks) : '—'}</td>
                <td className={tdCls}>{orders.length > 0 && hasGoogle ? money(totalCost / orders.length) : '—'}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-2 text-[11px] font-bold text-slate-500">التقسيم من أسماء المجموعات الإعلانية (غسالات / تلاجات / سخانات / بوتاجاز). أي مجموعة مش واضحة بتتحسب «غير مصنّف» ومش بتتوزّع على الفئات.</p>
      </div>

      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">آخر ٧ أيام</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-slate-800">
                <th className={thCls}>اليوم</th>
                <th className={thCls}>نقرات</th>
                <th className={thCls}>أوردرات</th>
                <th className={thCls}>استفسارات</th>
                <th className={thCls}>التكلفة</th>
                <th className={thCls}>تكلفة الأوردر</th>
              </tr>
            </thead>
            <tbody>
              {weekRows.map(row => (
                <tr key={row.day} className={`border-b border-slate-800/60 ${row.day === day ? 'bg-slate-800/40' : ''}`}>
                  <td className={tdCls}>{shortDay(row.day)}</td>
                  <td className={`${tdCls} ${row.clicks > 0 ? 'text-orange-300' : 'text-slate-500'}`}>{row.clicks > 0 ? fmt(row.clicks) : '—'}</td>
                  <td className={`${tdCls} ${row.orders > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>{fmt(row.orders)}</td>
                  <td className={`${tdCls} ${row.inquiries > 0 ? 'text-sky-300' : 'text-slate-500'}`}>{fmt(row.inquiries)}</td>
                  <td className={tdCls}>{row.cost > 0 ? money(row.cost) : '—'}</td>
                  <td className={tdCls}>{row.cost > 0 && row.orders > 0 ? money(row.cost / row.orders) : '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-700">
                <td className={`${tdCls} text-white`}>الإجمالي</td>
                <td className={`${tdCls} text-orange-300`}>{weekTotals.clicks > 0 ? fmt(weekTotals.clicks) : '—'}</td>
                <td className={`${tdCls} text-emerald-300`}>{fmt(weekTotals.orders)}</td>
                <td className={`${tdCls} text-sky-300`}>{fmt(weekTotals.inquiries)}</td>
                <td className={tdCls}>{weekTotals.cost > 0 ? money(weekTotals.cost) : '—'}</td>
                <td className={tdCls}>{weekTotals.cost > 0 && weekTotals.orders > 0 ? money(weekTotals.cost / weekTotals.orders) : '—'}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        {weekExcludedInquiries > 0 && (
          <p className="mt-2 text-[11px] font-bold text-slate-500">مستبعد في الأسبوع: {fmt(weekExcludedInquiries)} استفسار نوعه «رقم خطأ» أو «منافس».</p>
        )}
      </div>
      </>)}

      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">ملاحظات وإيه اللي محتاج تحسين</h3>
        {notes.length === 0 && <p className="text-xs font-bold text-slate-400">مفيش ملاحظات.</p>}
        <ul className="space-y-1">
          {notes.map((note, index) => (
            <li key={index} className={`text-sm font-bold ${note.kind === 'warn' ? 'text-amber-300' : note.kind === 'good' ? 'text-emerald-300' : 'text-slate-300'}`}>
              • {note.text}
            </li>
          ))}
          {googleNotes.map((row, index) => (
            <li key={`g-${index}`} className="text-sm font-bold text-sky-300">• من جوجل: {row.note}</li>
          ))}
        </ul>
      </div>

      {/* قسم Google Analytics مخفي لحد ما يبقى فيه بيانات حقيقية في ga4_daily_metrics.
          الجدول والـ endpoint (api/ga4-ingest) والمكوّن كله موجودين زي ما هما — بس مش ظاهرين للعميل. */}
      {ga4Rows.length > 0 && (
      <div className={box}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-white">Google Analytics — أرقام يومية</h3>
          <span className="text-[11px] font-bold text-slate-500">{shortDay(weekStart)} ← {shortDay(day)} · نفس أرقام اليوم المختار</span>
        </div>
        {ga4Rows.length === 0 ? (
          <p className="text-xs font-bold text-slate-400">
            أرقام Google Analytics هتظهر هنا أول ما السحب اليومي يبدأ — بتيجي أوتوماتيك من سكربت على حساب جوجل، مش بتتكتب بإيد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className={thCls}>التاريخ</th>
                  <th className={thCls}>المصدر / الوسيط</th>
                  <th className={thCls}>صفحة الوصول</th>
                  <th className={thCls}>الجلسات</th>
                  <th className={thCls}>المستخدمون</th>
                  <th className={thCls}>متوسط التفاعل</th>
                  <th className={thCls}>call_click</th>
                  <th className={thCls}>whatsapp_click</th>
                  <th className={thCls}>booking</th>
                </tr>
              </thead>
              <tbody>
                {ga4Rows.map((row, index) => (
                  <tr key={`${row.day}-${row.source_medium}-${row.landing_page}-${index}`} className="border-b border-slate-800/60">
                    <td className={tdCls}>{shortDay(String(row.day))}</td>
                    <td className="px-2 py-2 text-xs font-bold text-slate-300">{String(row.source_medium || '(not set)')}</td>
                    <td className="px-2 py-2 text-xs font-bold text-sky-300">{String(row.landing_page || '(not set)')}</td>
                    <td className={`${tdCls} ${n0(row.sessions) > 0 ? 'text-white' : 'text-slate-500'}`}>{fmt(row.sessions)}</td>
                    <td className={tdCls}>{fmt(row.total_users)}</td>
                    <td className={tdCls}>{String(Math.floor(n0(row.avg_engagement_seconds) / 60)) + ':' + String(Math.round(n0(row.avg_engagement_seconds) % 60)).padStart(2, '0')}</td>
                    <td className={`${tdCls} ${n0(row.call_click) > 0 ? 'text-orange-300' : 'text-slate-500'}`}>{fmt(row.call_click)}</td>
                    <td className={`${tdCls} ${n0(row.whatsapp_click) > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>{fmt(row.whatsapp_click)}</td>
                    <td className={`${tdCls} ${n0(row.booking) > 0 ? 'text-sky-300' : 'text-slate-500'}`}>{fmt(row.booking)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-700">
                  <td className={`${tdCls} text-white`}>الإجمالي</td>
                  <td className={tdCls}>—</td>
                  <td className={tdCls}>—</td>
                  <td className={`${tdCls} text-white`}>{fmt(ga4Rows.reduce((sum, row) => sum + n0(row.sessions), 0))}</td>
                  <td className={tdCls}>{fmt(ga4Rows.reduce((sum, row) => sum + n0(row.total_users), 0))}</td>
                  <td className={tdCls}>—</td>
                  <td className={`${tdCls} text-orange-300`}>{fmt(ga4Rows.reduce((sum, row) => sum + n0(row.call_click), 0))}</td>
                  <td className={`${tdCls} text-emerald-300`}>{fmt(ga4Rows.reduce((sum, row) => sum + n0(row.whatsapp_click), 0))}</td>
                  <td className={`${tdCls} text-sky-300`}>{fmt(ga4Rows.reduce((sum, row) => sum + n0(row.booking), 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
