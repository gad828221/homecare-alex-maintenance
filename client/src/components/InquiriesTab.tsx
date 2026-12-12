import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// تبويب "الاستفسارات": سجل سريع للمكالمات والرسائل الواردة من إعلانات جوجل والموقع.
// جدول inquiries منفصل تماماً عن الأوردرات والخزنة، والصلاحية: مدير النظام ومدير العمليات فقط.
const box = 'bg-slate-900 rounded-xl p-4 border border-slate-800';
const input = 'w-full rounded-lg bg-slate-950 border border-slate-700 text-white px-3 py-2 text-sm';
const btn = 'rounded-lg px-4 py-2 text-sm font-bold';

const SOURCES = [
  { id: 'google_ads', label: 'جوجل' },
  { id: 'website', label: 'الموقع' },
  { id: 'whatsapp', label: 'واتساب' },
  { id: 'call', label: 'مكالمة' },
  { id: 'unknown', label: 'غير معروف' },
];
const KINDS = [
  { id: 'inquiry', label: 'استفسار' },
  { id: 'price_inquiry', label: 'استفسار سعر' },
  { id: 'competitor', label: 'منافس' },
  { id: 'wrong_number', label: 'رقم خطأ' },
  { id: 'existing_customer', label: 'عميل قديم' },
  { id: 'other', label: 'أخرى' },
];
const SOURCE_LABEL: Record<string, string> = Object.fromEntries(SOURCES.map(s => [s.id, s.label]));
const KIND_LABEL: Record<string, string> = Object.fromEntries(KINDS.map(k => [k.id, k.label]));

// إزاحة القاهرة الحقيقية (تتغير بين الصيف والشتاء) بدل تثبيت +2 أو +3.
const cairoOffsetMs = (utcDate: Date) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(utcDate).filter(p => p.type !== 'literal');
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value || 0);
  const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return wall - utcDate.getTime();
};
export const cairoDayRange = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  const mid = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const startMs = Date.UTC(y, m - 1, d) - cairoOffsetMs(mid);
  const nextMid = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0));
  const endMs = Date.UTC(y, m - 1, d + 1) - cairoOffsetMs(nextMid);
  return { startISO: new Date(startMs).toISOString(), endISO: new Date(endMs).toISOString() };
};
export const cairoWallToISO = (value: string) => {
  const [datePart, timePart = '00:00'] = value.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  const wallMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  const guess = new Date(wallMs);
  return new Date(wallMs - cairoOffsetMs(guess)).toISOString();
};
const cairoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const cairoNowClock = () => new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date());
const clockOf = (iso?: string | null) => iso
  ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(iso))
  : '-';
const isMissingTable = (message: string) => /relation|does not exist|schema cache/i.test(message);

// الاسم المعروض في «سجّله» بييجي من دور المستخدم مش من قيمة ثابتة،
// والحسابات الداخلية (زي حساب مساعد المنصة) ما تظهرش خالص — بتتعرض «المدير».
const ROLE_LABELS: Record<string, string> = {
  admin: 'المدير',
  manager: 'مدير العمليات',
  'data-entry': 'مدخل بيانات',
};
const LOGGER_FALLBACK: Record<string, string> = {
  instinct: 'المدير',
  admin: 'المدير',
  manager: 'مدير العمليات',
  'data-entry': 'مدخل بيانات',
};
const loggerLabel = (value: string | null | undefined, roles: Record<string, string>): string => {
  const raw = String(value || '').trim();
  if (!raw) return '-';
  const key = raw.toLowerCase();
  if (key === 'instinct') return 'المدير';
  const role = roles[key];
  if (role && ROLE_LABELS[role]) return ROLE_LABELS[role];
  return LOGGER_FALLBACK[key] || raw;
};

export default function InquiriesTab() {
  const [source, setSource] = useState('google_ads');
  const [kind, setKind] = useState('inquiry');
  const [note, setNote] = useState('');
  const [phone, setPhone] = useState('');
  const [showPhone, setShowPhone] = useState(false);
  const [customTime, setCustomTime] = useState(false);
  const [timeValue, setTimeValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loggerRoles, setLoggerRoles] = useState<Record<string, string>>({});

  const today = useMemo(() => cairoToday(), []);
  const todayRange = useMemo(() => cairoDayRange(today), [today]);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: e } = await supabase
      .from('inquiries')
      .select('id,received_at,source,kind,phone,note,follow_up,logged_by,created_at')
      .gte('received_at', todayRange.startISO)
      .lt('received_at', todayRange.endISO)
      .order('received_at', { ascending: false })
      .limit(50);
    if (e) setError(isMissingTable(e.message) ? 'جدول الاستفسارات لم يُفعّل بعد في قاعدة البيانات.' : e.message);
    else { setRows(data || []); setTodayCount((data || []).length); }
    setLoading(false);
  }, [todayRange.startISO, todayRange.endISO]);

  useEffect(() => { void load(); }, [load]);

  // دور كل مستخدم، عشان «سجّله» يتعرض بلقب الدور (مدير / مدير عمليات / مدخل بيانات) بدل الاسم الداخلي.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data } = await supabase.from('users').select('username,role');
      if (!alive || !Array.isArray(data)) return;
      const map: Record<string, string> = {};
      for (const u of data as Array<{ username?: string; role?: string }>) {
        const name = String(u?.username || '').trim().toLowerCase();
        if (name && u?.role) map[name] = String(u.role);
      }
      setLoggerRoles(map);
    })();
    return () => { alive = false; };
  }, []);

  const register = async () => {
    setSaving(true); setMsg(''); setError('');
    const receivedAt = customTime && timeValue ? cairoWallToISO(timeValue) : new Date().toISOString();
    const payload: Record<string, any> = {
      source,
      kind,
      received_at: receivedAt,
      note: note.trim() ? note.trim() : null,
      phone: showPhone && phone.trim() ? phone.trim() : null,
      follow_up: kind === 'inquiry' || kind === 'price_inquiry' ? 'needs_follow_up' : 'done',
    };
    const { error: e } = await supabase.from('inquiries').insert(payload);
    setSaving(false);
    if (e) { setError(isMissingTable(e.message) ? 'جدول الاستفسارات لم يُفعّل بعد في قاعدة البيانات.' : `تعذر التسجيل: ${e.message}`); return; }
    setNote(''); setPhone(''); setShowPhone(false); setCustomTime(false); setTimeValue('');
    setMsg(`تم تسجيل ${KIND_LABEL[kind] || kind} — ${SOURCE_LABEL[source] || source} الساعة ${clockOf(receivedAt)}`);
    void load();
  };

  const undo = async (row: any) => {
    if (!window.confirm('حذف هذا التسجيل؟')) return;
    setMsg(''); setError('');
    const { error: e } = await supabase.from('inquiries').delete().eq('id', row.id);
    if (e) { setError(`تعذر الحذف: ${e.message}`); return; }
    setMsg('تم حذف التسجيل');
    void load();
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black text-white">تسجيل استفسار</h2>
        <span className="text-xs font-bold text-slate-300">اليوم: {today} · {cairoNowClock()}</span>
      </div>

      <div className={box}>
        <div className="space-y-3">
          <div>
            <p className="mb-1 text-xs font-black text-slate-400">المصدر</p>
            <div className="flex flex-wrap gap-2">
              {SOURCES.map(s => (
                <button key={s.id} type="button" onClick={() => setSource(s.id)}
                  className={`${btn} border ${source === s.id ? 'bg-orange-600 text-white border-orange-500' : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-orange-500'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-xs font-black text-slate-400">النوع</p>
            <div className="flex flex-wrap gap-2">
              {KINDS.map(k => (
                <button key={k.id} type="button" onClick={() => setKind(k.id)}
                  className={`${btn} border ${kind === k.id ? 'bg-orange-600 text-white border-orange-500' : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-orange-500'}`}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <input className={input} value={note} onChange={e => setNote(e.target.value)} placeholder="ملاحظة قصيرة (اختياري)" maxLength={200} />

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button type="button" onClick={() => setShowPhone(v => !v)} className={`${btn} border ${showPhone ? 'bg-slate-800 text-orange-300 border-orange-500' : 'bg-slate-950 text-slate-300 border-slate-700'}`}>
              {showPhone ? '- رقم' : '+ رقم'}
            </button>
            <button type="button" onClick={() => { setCustomTime(v => !v); if (!timeValue) setTimeValue(`${today}T${new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())}`); }}
              className={`${btn} border ${customTime ? 'bg-slate-800 text-orange-300 border-orange-500' : 'bg-slate-950 text-slate-300 border-slate-700'}`}>
              {customTime ? 'الوقت الآن' : 'وقت مختلف'}
            </button>
            {customTime && <input type="datetime-local" className={`${input} max-w-[220px]`} value={timeValue} onChange={e => setTimeValue(e.target.value)} />}
          </div>
          {showPhone && <input className={input} value={phone} onChange={e => setPhone(e.target.value)} placeholder="رقم الهاتف (اختياري)" inputMode="tel" />}

          <button type="button" onClick={register} disabled={saving}
            className={`w-full rounded-xl py-3 text-base font-black text-white ${saving ? 'bg-slate-700' : 'bg-orange-600 hover:bg-orange-500'}`}>
            {saving ? 'جارٍ التسجيل...' : 'تسجيل'}
          </button>
          {msg && <p className="text-xs font-bold text-emerald-300">{msg}</p>}
          {error && <p className="text-xs font-bold text-rose-300">{error}</p>}
        </div>
      </div>

      <div className={box}>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-black text-white">آخر 5 تسجيلات اليوم</h3>
          <span className="text-xs font-bold text-slate-400">إجمالي اليوم: {todayCount}</span>
        </div>
        {loading && <p className="text-xs text-slate-400">جارٍ التحميل...</p>}
        {!loading && rows.length === 0 && <p className="text-xs text-slate-400">لا توجد تسجيلات اليوم.</p>}
        <div className="space-y-2">
          {rows.slice(0, 5).map(r => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-white">
                  {clockOf(r.received_at)} · {KIND_LABEL[r.kind] || r.kind} · {SOURCE_LABEL[r.source] || r.source}
                </p>
                {r.note && <p className="truncate text-xs text-slate-300">{r.note}</p>}
                {r.phone && <p className="text-xs text-slate-400" dir="ltr">{r.phone}</p>}
                <p className="text-[10px] text-slate-500">سجّله: {loggerLabel(r.logged_by, loggerRoles)}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => undo(r)} className={`${btn} bg-slate-800 text-rose-300`}>تراجع</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
