import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { cairoDayRange } from './InquiriesTab';

// تبويب "إعلانات جوجل": مقارنة أرقام لوحة جوجل اليدوية بما سُجّل فعلياً عندنا.
// مدير النظام فقط — القراءة والكتابة على ad_daily_stats محمية بـ RLS.
const box = 'bg-slate-900 rounded-xl p-4 border border-slate-800';
const input = 'w-full rounded-lg bg-slate-950 border border-slate-700 text-white px-3 py-2 text-sm';
const btn = 'rounded-lg px-4 py-2 text-sm font-bold';

const KIND_LABEL: Record<string, string> = {
  inquiry: 'استفسار', competitor: 'منافس', wrong_number: 'رقم خطأ', existing_customer: 'عميل قديم', other: 'أخرى',
};

const cairoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const shiftDay = (day: string, delta: number) => {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + delta));
  return t.toISOString().slice(0, 10);
};
const isMissingTable = (message: string) => /relation|does not exist|schema cache/i.test(message);
const num = (v: string) => (v.trim() === '' ? null : Math.max(0, Math.floor(Number(v))));
const fmtNum = (v: number | null | undefined) => (v === null || v === undefined ? '—' : String(v));

// نفس منطق قراءة مصدر الأوردر المستخدم في لوحة الأوردرات.
const orderSource = (order: any) => {
  const notes = [order?.admin_notes, order?.notes].map(v => String(v || '')).filter(Boolean);
  for (const n of notes) {
    const m = n.match(/(?:مصدر التسجيل|سجل بواسطة|مسجل بواسطة)\s*:\s*([^\]\n]+)/i);
    if (m) return m[1].trim();
  }
  if (order?.created_by_role === 'customer') return 'عميل';
  if (order?.created_by_role === 'admin') return 'مدير النظام';
  if (order?.created_by_role === 'manager') return 'مدير العمليات';
  return 'غير محفوظ';
};
const isWebsiteOrder = (order: any) => {
  const src = orderSource(order);
  return src.includes('عميل') || String(order?.order_number || '').startsWith('MG-');
};

export default function AdsComparisonTab({ userRole }: { userRole?: string | null }) {
  const isAdmin = userRole === 'admin';
  const [day, setDay] = useState(cairoToday());
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [calls, setCalls] = useState('');
  const [saved, setSaved] = useState<{ phone_clicks: number | null; whatsapp_clicks: number | null; calls: number | null; updated_by?: string } | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const range = useMemo(() => cairoDayRange(day), [day]);

  const load = useCallback(async () => {
    setLoading(true); setError(''); setMsg('');
    const [statsRes, ordersRes, inqRes] = await Promise.all([
      supabase.from('ad_daily_stats').select('day,phone_clicks,whatsapp_clicks,calls,updated_by,updated_at').eq('day', day).maybeSingle(),
      supabase.from('orders').select('id,order_number,admin_notes,notes,created_by_role,created_at,status').gte('created_at', range.startISO).lt('created_at', range.endISO),
      supabase.from('inquiries').select('id,received_at,source,kind,follow_up').gte('received_at', range.startISO).lt('received_at', range.endISO),
    ]);
    if (statsRes.error) setError(isMissingTable(statsRes.error.message) ? 'جدول أرقام الإعلانات لم يُفعّل بعد في قاعدة البيانات.' : statsRes.error.message);
    if (ordersRes.error) setError(prev => prev || ordersRes.error.message);
    if (inqRes.error) setError(prev => prev || (isMissingTable(inqRes.error.message) ? 'جدول الاستفسارات لم يُفعّل بعد في قاعدة البيانات.' : inqRes.error.message));
    const s: any = statsRes.data;
    setSaved(s ? { phone_clicks: s.phone_clicks, whatsapp_clicks: s.whatsapp_clicks, calls: s.calls, updated_by: s.updated_by } : null);
    setPhone(s && s.phone_clicks !== null ? String(s.phone_clicks) : '');
    setWhatsapp(s && s.whatsapp_clicks !== null ? String(s.whatsapp_clicks) : '');
    setCalls(s && s.calls !== null ? String(s.calls) : '');
    setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
    setInquiries(Array.isArray(inqRes.data) ? inqRes.data : []);
    setLoading(false);
  }, [day, range.startISO, range.endISO]);

  useEffect(() => { if (isAdmin) void load(); }, [isAdmin, load]);

  if (!isAdmin) return <div className={box}>هذا القسم لمدير النظام فقط.</div>;

  const websiteOrders = orders.filter(isWebsiteOrder);
  const staffOrders = orders.filter(o => !isWebsiteOrder(o));
  const inquiriesByKind = inquiries.reduce((acc: Record<string, number>, r: any) => {
    acc[r.kind] = (acc[r.kind] || 0) + 1;
    return acc;
  }, {});
  const needsFollowUp = inquiries.filter((r: any) => r.follow_up === 'needs_follow_up').length;

  const phoneN = num(phone), whatsappN = num(whatsapp), callsN = num(calls);
  const incomingTotal = (phoneN || 0) + (whatsappN || 0) + (callsN || 0);
  const recordedTotal = websiteOrders.length + staffOrders.length + inquiries.length;
  const diff = incomingTotal - recordedTotal;

  const save = async () => {
    setSaving(true); setMsg(''); setError('');
    const { error: e } = await supabase.from('ad_daily_stats').upsert({
      day,
      phone_clicks: phoneN,
      whatsapp_clicks: whatsappN,
      calls: callsN,
    }, { onConflict: 'day' });
    setSaving(false);
    if (e) { setError(isMissingTable(e.message) ? 'جدول أرقام الإعلانات لم يُفعّل بعد في قاعدة البيانات.' : `تعذر الحفظ: ${e.message}`); return; }
    setMsg('تم حفظ أرقام جوجل لهذا اليوم');
    void load();
  };

  const statusOf = (value: number | null | undefined) => (value === null || value === undefined ? 'غير مُدخل' : 'مُدخل يدوي');

  const reportText = [
    `تقرير داخلي — ${day}`,
    `استفسارات: ${inquiries.length} (${Object.entries(inquiriesByKind).map(([k, v]) => `${KIND_LABEL[k] || k}: ${v}`).join(' · ') || 'لا يوجد'})`,
    `تحتاج متابعة: ${needsFollowUp}`,
    `جوجل (يدوي): نقرات اتصال ${fmtNum(saved?.phone_clicks ?? phoneN)} · نقرات واتساب ${fmtNum(saved?.whatsapp_clicks ?? whatsappN)} · مكالمات ${fmtNum(saved?.calls ?? callsN)}`,
    `أوردرات: الموقع ${websiteOrders.length} · الموظفين ${staffOrders.length}`,
    `فرق للمراجعة: ${diff}`,
  ].join('\n');

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('تعذر النسخ من المتصفح');
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black text-white">إعلانات جوجل — مقارنة اليوم</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDay(shiftDay(day, -1))} className={`${btn} bg-slate-800 text-slate-200`}>اليوم السابق</button>
          <input type="date" className={`${input} max-w-[170px]`} value={day} onChange={e => setDay(e.target.value || cairoToday())} />
          <button type="button" onClick={() => setDay(shiftDay(day, 1))} className={`${btn} bg-slate-800 text-slate-200`}>اليوم التالي</button>
          <button type="button" onClick={() => setDay(cairoToday())} className={`${btn} bg-orange-600 text-white`}>اليوم</button>
        </div>
      </div>

      {loading && <div className={box}>جارٍ التحميل...</div>}
      {error && <div className={`${box} text-rose-300`}>{error}</div>}
      {msg && <div className={`${box} text-emerald-300`}>{msg}</div>}

      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">أرقام لوحة جوجل (تُكتب يدوياً)</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block text-xs font-bold text-slate-300">نقرات الاتصال
            <input className={`${input} mt-1`} inputMode="numeric" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d]/g, ''))} placeholder="0" />
          </label>
          <label className="block text-xs font-bold text-slate-300">نقرات واتساب
            <input className={`${input} mt-1`} inputMode="numeric" value={whatsapp} onChange={e => setWhatsapp(e.target.value.replace(/[^\d]/g, ''))} placeholder="0" />
          </label>
          <label className="block text-xs font-bold text-slate-300">مكالمات
            <input className={`${input} mt-1`} inputMode="numeric" value={calls} onChange={e => setCalls(e.target.value.replace(/[^\d]/g, ''))} placeholder="0" />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={save} disabled={saving} className={`${btn} ${saving ? 'bg-slate-700 text-white' : 'bg-orange-600 text-white'}`}>{saving ? 'جارٍ الحفظ...' : 'حفظ أرقام اليوم'}</button>
          <span className="text-xs font-bold text-slate-400">آخر حفظ: {saved?.updated_by ? `${saved.updated_by}` : 'لا يوجد'} — الحالة: {statusOf(saved?.phone_clicks)} / {statusOf(saved?.whatsapp_clicks)} / {statusOf(saved?.calls)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className={box}>
          <h3 className="mb-2 text-sm font-black text-white">الوارد من جوجل</h3>
          <ul className="space-y-1 text-sm text-slate-200">
            <li className="flex justify-between"><span>نقرات الاتصال</span><span className="font-black">{fmtNum(saved?.phone_clicks ?? phoneN)}</span></li>
            <li className="flex justify-between"><span>نقرات واتساب</span><span className="font-black">{fmtNum(saved?.whatsapp_clicks ?? whatsappN)}</span></li>
            <li className="flex justify-between"><span>مكالمات</span><span className="font-black">{fmtNum(saved?.calls ?? callsN)}</span></li>
            <li className="flex justify-between border-t border-slate-800 pt-1"><span>الإجمالي</span><span className="font-black text-orange-300">{incomingTotal}</span></li>
          </ul>
        </div>
        <div className={box}>
          <h3 className="mb-2 text-sm font-black text-white">المسجّل عندنا (تلقائي)</h3>
          <ul className="space-y-1 text-sm text-slate-200">
            <li className="flex justify-between"><span>أوردرات الموقع</span><span className="font-black">{websiteOrders.length}</span></li>
            <li className="flex justify-between"><span>أوردرات الموظفين</span><span className="font-black">{staffOrders.length}</span></li>
            <li className="flex justify-between"><span>استفسارات مسجلة</span><span className="font-black">{inquiries.length}</span></li>
            <li className="flex justify-between border-t border-slate-800 pt-1"><span>الإجمالي</span><span className="font-black text-emerald-300">{recordedTotal}</span></li>
          </ul>
        </div>
      </div>

      <div className={`${box} border-orange-500/40`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-white">فرق للمراجعة</h3>
          <span className={`text-2xl font-black ${diff === 0 ? 'text-emerald-300' : 'text-amber-300'}`}>{diff}</span>
        </div>
        <p className="mt-1 text-xs font-bold text-slate-400">الفرق = (نقرات + مكالمات جوجل) − (أوردرات + استفسارات مسجلة). الأرقام اليدوية من لوحة جوجل، والباقي تلقائي من النظام؛ الفرق يساعد على المراجعة فقط وليس حكماً على الحملة.</p>
      </div>

      <div className={box}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-white">تقرير آخر اليوم (داخلي)</h3>
          <button type="button" onClick={copyReport} className={`${btn} bg-slate-800 text-slate-200`}>{copied ? 'تم النسخ' : 'نسخ التقرير'}</button>
        </div>
        <pre className="whitespace-pre-wrap rounded-lg bg-slate-950 p-3 text-xs leading-6 text-slate-200">{reportText}</pre>
        <p className="mt-2 text-[11px] font-bold text-slate-500">حالة كل رقم: أرقام جوجل يدوية ({statusOf(saved?.phone_clicks)} · {statusOf(saved?.whatsapp_clicks)} · {statusOf(saved?.calls)})، والأوردرات والاستفسارات تلقائية من النظام. التقرير للعرض الداخلي فقط ولا يُرسل لأي عميل أو شريك.</p>
      </div>

      <div className={box}>
        <h3 className="mb-2 text-sm font-black text-white">تفصيل الاستفسارات</h3>
        {inquiries.length === 0 ? <p className="text-xs text-slate-400">لا توجد استفسارات مسجلة في هذا اليوم.</p> : (
          <div className="flex flex-wrap gap-2">
            {Object.entries(inquiriesByKind).map(([k, v]) => (
              <span key={k} className="rounded-full bg-slate-950 px-3 py-1 text-xs font-black text-slate-200">{KIND_LABEL[k] || k}: {v}</span>
            ))}
            {inquiries.some((r: any) => r.source === 'google_ads') && (
              <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-black text-orange-300">من جوجل: {inquiries.filter((r: any) => r.source === 'google_ads').length}</span>
            )}
            {inquiries.some((r: any) => r.source === 'website') && (
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-black text-slate-300">من الموقع: {inquiries.filter((r: any) => r.source === 'website').length}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
