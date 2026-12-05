import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { sendExternalPush } from '../utils/pushNotifications';
import { itemKey, type ItemState } from '../utils/contractChecklist';

// زيارات عقود الصيانة للفني: يرى زياراته هو فقط (من دالة آمنة)، بدون أسعار أو فواتير.
const box = 'bg-slate-900 rounded-xl p-4 border border-slate-800';
const input = 'w-full rounded-lg bg-slate-950 border border-slate-700 text-white px-3 py-2 text-sm';

type Props = { techName: string };

export default function ContractsTech({ techName }: Props) {
  const [visits, setVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setErr('');
    const { data, error } = await supabase.rpc('tech_my_contract_visits');
    if (error) setErr(/function|does not exist|schema cache/i.test(error.message) ? 'لا توجد زيارات عقود حالياً.' : error.message);
    else setVisits(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-3" dir="rtl">
      <h2 className="text-base font-black text-white">زيارات عقود الصيانة</h2>
      {loading && <div className={box}>جاري التحميل...</div>}
      {!loading && err && <div className={`${box} text-slate-300 text-sm`}>{err}</div>}
      {!loading && !err && visits.length === 0 && <div className={`${box} text-slate-300 text-sm`}>لا توجد زيارات عقود معينة لك.</div>}
      {visits.map(v => (
        <div key={v.visit_id} className={box}>
          <button className="w-full text-right" onClick={() => setOpenId(openId === v.visit_id ? null : v.visit_id)}>
            <div className="flex justify-between gap-2"><b className="text-white">{v.customer}</b><span className="text-xs text-orange-300">{v.date}</span></div>
            <p className="text-xs text-slate-400 mt-1">{v.address || ''} · {(v.units || []).length} وحدة</p>
          </button>
          {openId === v.visit_id && <VisitForm visit={v} techName={techName} onDone={() => { setOpenId(null); load(); }} />}
        </div>
      ))}
    </div>
  );
}

function VisitForm({ visit, techName, onDone }: { visit: any; techName: string; onDone: () => void }) {
  const tpl: { section: string; items: string[] }[] = visit.template || [];
  const [state, setState] = useState<Record<string, Record<string, ItemState>>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [onsite, setOnsite] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const setItem = (uid: string, k: string, v: ItemState) => setState(p => ({ ...p, [uid]: { ...(p[uid] || {}), [k]: v } }));
  const total = tpl.reduce((n, s) => n + s.items.length, 0);
  // لمسة واحدة: كل بنود الوحدة "تم" (يمكن تغيير أي بند بعدها إلى "مشكلة")
  const setAllOk = (uid: string) => setState(p => {
    const all: Record<string, ItemState> = {};
    tpl.forEach(s => s.items.forEach(i => { all[itemKey(s.section, i)] = 'ok'; }));
    return { ...p, [uid]: all };
  });

  const submit = async () => {
    setErr('');
    const units = (visit.units || []).map((u: any) => {
      const ck = state[u.unit_id] || {};
      if (Object.keys(ck).length < total) return null;
      return { unit_id: u.unit_id, checklist: ck, result: Object.values(ck).includes('issue') ? 'issue' : 'done', note: notes[u.unit_id] || null };
    });
    if (units.some((x: any) => !x)) return setErr('أكمل بنود كل الوحدات (تم / مشكلة / لا ينطبق)');
    if (!window.confirm('تأكيد إنهاء الزيارة؟ لا يمكن تعديلها بعد ذلك.')) return;
    setSaving(true);
    const { error } = await supabase.rpc('tech_submit_contract_visit', { p_visit: visit.visit_id, p_onsite: onsite.trim() || null, p_units: units, p_note: note.trim() || null });
    if (error) { setSaving(false); return setErr(error.message); }
    // إشعار فوري للمدير (غير عاجل) عبر نفس خدمة الإشعارات؛ الإشعار المسجل في السجل يتم داخل الدالة
    void sendExternalPush({ event: 'system_alert', title: '✅ زيارة عقد تمت', message: `${visit.customer}\nالفني: ${techName}\nاستقبله: ${onsite.trim() || '-'}`, targetRoles: ['admin', 'manager'] });
    setSaving(false); onDone();
  };

  return (
    <div className="mt-3 space-y-4">
      {(visit.units || []).map((u: any) => (
        <div key={u.unit_id} className="rounded-lg border border-slate-700 p-3">
          <div className="flex items-center justify-between gap-2">
            <b className="text-white text-sm">{u.label}{u.hp ? ` · ${u.hp} حصان` : ''}{u.location ? ` · ${u.location}` : ''}</b>
            <button type="button" onClick={() => setAllOk(u.unit_id)} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-black text-white">كل البنود تمام ✓</button>
          </div>
          {tpl.map(s => (
            <div key={s.section} className="mt-2">
              <p className="text-xs font-black text-orange-300">{s.section}</p>
              {s.items.map(i => {
                const k = itemKey(s.section, i); const cur = state[u.unit_id]?.[k];
                return (
                  <div key={k} className="flex items-center justify-between gap-2 py-1 text-sm text-slate-200">
                    <span>{i}</span>
                    <span className="flex gap-1 shrink-0">
                      {([['ok', 'تم'], ['issue', 'مشكلة'], ['na', 'لا ينطبق']] as [ItemState, string][]).map(([val, label]) => (
                        <button key={val} type="button" onClick={() => setItem(u.unit_id, k, val)}
                          className={`rounded-md px-2 py-1 text-xs font-bold ${cur === val ? (val === 'issue' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white') : 'bg-slate-800 text-slate-300'}`}>{label}</button>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
          <input className={`${input} mt-2`} placeholder="ملاحظة على الوحدة (اختياري)" value={notes[u.unit_id] || ''} onChange={e => setNotes(p => ({ ...p, [u.unit_id]: e.target.value }))} />
        </div>
      ))}
      <input className={input} placeholder="اسم من استقبلني في الموقع (اختياري)" value={onsite} onChange={e => setOnsite(e.target.value)} />
      <textarea className={input} rows={2} placeholder="ملاحظات عامة للزيارة" value={note} onChange={e => setNote(e.target.value)} />
      {err && <p className="text-sm text-rose-300">{err}</p>}
      <button disabled={saving} onClick={submit} className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-black text-white">{saving ? 'جاري الحفظ...' : 'تم إنهاء الزيارة'}</button>
    </div>
  );
}
