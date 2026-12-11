import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { authedFetch } from '../lib/authedFetch';
import { DEFAULT_CONTRACT_CHECKLIST, checklistToText, textToChecklist, itemKey } from '../utils/contractChecklist';

// تبويب "عقود الصيانة": منفصل تماماً عن الأوردرات والخزنة. يقرأ ويكتب جداول contracts_* فقط.
const TEST_PREFIX = '[تجريبي]';
const box = 'bg-slate-900 rounded-xl p-4 border border-slate-800';
const input = 'w-full rounded-lg bg-slate-950 border border-slate-700 text-white px-3 py-2 text-sm';
const btn = 'rounded-lg px-4 py-2 text-sm font-bold';
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : '-');
const todayCairo = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

type Props = { technicians: any[]; userRole?: string | null };

export default function ContractsAdmin({ technicians, userRole }: Props) {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const { data, error: e } = await supabase.from('contracts_contracts').select('*, contracts_units(id), contracts_visits(id,status,scheduled_date)').order('created_at', { ascending: false });
    if (e) setError(/relation|does not exist|schema cache/i.test(e.message) ? 'جداول العقود لم تُفعّل بعد في قاعدة البيانات.' : e.message);
    else setContracts(data || []);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const canWrite = userRole === 'admin' || userRole === 'manager';
  if (!canWrite) return <div className={box}>هذا القسم للمدير فقط.</div>;

  const removeTestData = async () => {
    if (!window.confirm('حذف كل العقود التجريبية فقط (اللي عنوانها يبدأ بـ [تجريبي])؟')) return;
    const { error: e } = await supabase.from('contracts_contracts').delete().like('title', `${TEST_PREFIX}%`);
    setMsg(e ? `تعذر الحذف: ${e.message}` : 'تم حذف البيانات التجريبية'); setSelected(null); load();
  };

  // إعادة قراءة العقد بعد أي تعديل على بياناته، عشان الشاشة والفاتورة ياخدوا القيم الجديدة
  const refreshSelected = async (id: string) => {
    const { data } = await supabase.from('contracts_contracts').select('*, contracts_units(id), contracts_visits(id,status,scheduled_date)').eq('id', id).single();
    if (data) setSelected(data);
    load();
  };
  if (selected) return <ContractDetail contract={selected} technicians={technicians} userRole={userRole} onBack={() => { setSelected(null); load(); }} onSaved={() => refreshSelected(selected.id)} />;

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black text-white">عقود الصيانة</h2>
        <div className="flex gap-2">
          {contracts.some(c => String(c.title).startsWith(TEST_PREFIX)) && <button className={`${btn} bg-slate-800 text-rose-300`} onClick={removeTestData}>حذف التجريبي</button>}
          <button className={`${btn} bg-orange-600 text-white`} onClick={() => setShowForm(v => !v)}>{showForm ? 'إغلاق' : '+ عقد جديد'}</button>
        </div>
      </div>
      {msg && <div className={`${box} text-sm text-slate-200`}>{msg}</div>}
      {showForm && <NewContractForm onDone={() => { setShowForm(false); load(); }} />}
      {loading && <div className={box}>جاري التحميل...</div>}
      {error && <div className={`${box} text-rose-300`}>{error}</div>}
      {!loading && !error && contracts.length === 0 && <div className={`${box} text-slate-300`}>لا توجد عقود بعد. اضغط "عقد جديد".</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {contracts.map(c => {
          const visits = c.contracts_visits || [];
          return (
            <button key={c.id} onClick={() => setSelected(c)} className={`${box} text-right hover:border-orange-500`}>
              <div className="flex justify-between gap-2"><h3 className="font-bold text-white">{c.customer_name}</h3>
                <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-300">{c.status === 'active' ? 'ساري' : c.status}</span></div>
              <p className="text-sm text-slate-300 mt-1">{c.title}</p>
              <p className="text-xs text-slate-400 mt-2">{(c.contracts_units || []).length} وحدة · {visits.filter((v: any) => v.status === 'done').length} زيارة تمت · {visits.filter((v: any) => v.status === 'scheduled').length} مجدولة</p>
              {c.next_visit_date && <p className={`text-xs font-bold mt-1 ${String(c.next_visit_date).slice(0, 10) <= todayCairo() ? 'text-rose-300' : 'text-slate-300'}`}>الزيارة الشهرية: {String(c.next_visit_date).slice(0, 10)}{String(c.next_visit_date).slice(0, 10) <= todayCairo() ? ' · مستحقة' : ''}</p>}
              <p className="text-xs font-bold text-orange-300 mt-2">{(() => { const nv = visits.filter((v: any) => v.status === 'scheduled').sort((x: any, y: any) => String(x.scheduled_date).localeCompare(String(y.scheduled_date)))[0]; return nv ? `الزيارة القادمة: ${String(nv.scheduled_date).slice(0, 10)} ← افتح العقد للتفاصيل` : 'افتح العقد ← تعيين زيارة فني'; })()}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NewContractForm({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ customer_name: '', phone: '', address: '', title: '', details: '', frequency: 'monthly', start_date: '', end_date: '', internal_notes: '' });
  const [units, setUnits] = useState('');
  const [tpl, setTpl] = useState(checklistToText(DEFAULT_CONTRACT_CHECKLIST));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  const save = async () => {
    setErr('');
    if (!f.customer_name.trim() || !f.title.trim()) return setErr('اسم العميل وعنوان العقد مطلوبين');
    const phone = f.phone.replace(/\D/g, '');
    if (f.phone && (phone.length < 8 || phone.length > 13)) return setErr('رقم التليفون غير صحيح');
    const checklist = textToChecklist(tpl);
    if (!checklist.length) return setErr('أضف بنود الفحص');
    setSaving(true);
    const { data: c, error: e } = await supabase.from('contracts_contracts').insert({
      customer_name: f.customer_name.trim(), phone: f.phone.trim() || null, address: f.address.trim() || null, title: f.title.trim(),
      details: f.details.trim() || null, frequency: f.frequency, start_date: f.start_date || null, end_date: f.end_date || null,
      internal_notes: f.internal_notes.trim() || null, checklist_template: checklist,
    }).select().single();
    if (e || !c) { setSaving(false); return setErr(e?.message || 'تعذر الحفظ'); }
    const rows = units.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [label, hp, location] = l.split(/[,،]/).map(s => s.trim());
      const n = parseFloat(String(hp || '').replace(',', '.'));
      return { contract_id: c.id, label: label || l, unit_type: 'تكييف', capacity_hp: Number.isFinite(n) ? n : null, location: location || null };
    });
    if (rows.length) { const { error: ue } = await supabase.from('contracts_units').insert(rows); if (ue) setErr(`تم حفظ العقد لكن الوحدات: ${ue.message}`); }
    setSaving(false); if (!rows.length || true) onDone();
  };

  return (
    <div className={`${box} space-y-3`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input className={input} placeholder="اسم العميل *" value={f.customer_name} onChange={e => set('customer_name', e.target.value)} />
        <input className={input} inputMode="tel" placeholder="التليفون" value={f.phone} onChange={e => set('phone', e.target.value)} />
        <input className={input} placeholder="عنوان العقد * (مثال: صيانة تكييف قاعة)" value={f.title} onChange={e => set('title', e.target.value)} />
        <input className={input} placeholder="العنوان / الموقع" value={f.address} onChange={e => set('address', e.target.value)} />
        <select className={input} value={f.frequency} onChange={e => set('frequency', e.target.value)}>
          <option value="monthly">زيارة شهرية</option><option value="quarterly">كل 3 شهور</option><option value="custom">مواعيد مخصصة</option>
        </select>
        <div className="grid grid-cols-2 gap-2"><input type="date" className={input} value={f.start_date} onChange={e => set('start_date', e.target.value)} /><input type="date" className={input} value={f.end_date} onChange={e => set('end_date', e.target.value)} /></div>
      </div>
      <textarea className={input} rows={2} placeholder="تفاصيل العقد" value={f.details} onChange={e => set('details', e.target.value)} />
      <textarea className={input} rows={4} placeholder={'الوحدات: سطر لكل وحدة\nالاسم، الحصان، المكان\nمثال: قاعة 1 - تكييف 1، 5، الدور الأرضي'} value={units} onChange={e => setUnits(e.target.value)} />
      <details><summary className="text-sm text-slate-300 cursor-pointer">بنود الفحص (افتراضية، يمكن تعديلها: سطر # للقسم وسطر لكل بند)</summary>
        <textarea className={`${input} mt-2`} rows={10} value={tpl} onChange={e => setTpl(e.target.value)} /></details>
      <textarea className={input} rows={2} placeholder="ملاحظات داخلية (لا تظهر للفني ولا للعميل)" value={f.internal_notes} onChange={e => set('internal_notes', e.target.value)} />
      {err && <p className="text-sm text-rose-300">{err}</p>}
      <div className="flex gap-2">
        <button disabled={saving} onClick={save} className={`${btn} bg-orange-600 text-white`}>{saving ? 'جاري الحفظ...' : 'حفظ العقد'}</button>
        <button disabled={saving} onClick={() => { setF({ ...f, customer_name: `${TEST_PREFIX} عميل تجريبي`, phone: '01000000000', title: `${TEST_PREFIX} عقد تجريبي` }); setUnits('تكييف تجريبي 1، 5، قاعة\nتكييف تجريبي 2، 2.25، مكتب'); }} className={`${btn} bg-slate-800 text-slate-200`}>ملء ببيانات تجريبية</button>
      </div>
    </div>
  );
}

function ContractDetail({ contract, technicians, userRole, onBack, onSaved }: { contract: any; technicians: any[]; userRole?: string | null; onBack: () => void; onSaved?: () => void }) {
  const [units, setUnits] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [vunits, setVunits] = useState<Record<string, any[]>>({});
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [techId, setTechId] = useState('');
  const [picked, setPicked] = useState<string[] | null>(null); // null = كل الوحدات
  const [newUnit, setNewUnit] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState('');
  // تعديل بيانات العقد: الاسم والتليفون والعنوان والتفاصيل وقيمة الشهر وعدد الزيارات والزيارة القادمة
  const [editing, setEditing] = useState(false);
  const [ef, setEf] = useState({ customer_name: contract.customer_name || '', phone: contract.phone || '', address: contract.address || '', details: contract.details || '', monthly_value: contract.monthly_value != null ? String(contract.monthly_value) : '', visits_per_month: contract.visits_per_month != null ? String(contract.visits_per_month) : '', next_visit_date: contract.next_visit_date || '' });
  const setE = (k: string, v: string) => setEf(p => ({ ...p, [k]: v }));
  const saveEdit = async () => {
    setErr('');
    if (!ef.customer_name.trim()) return setErr('اسم العميل مطلوب');
    const digits = String(ef.phone).replace(/\D/g, '');
    if (ef.phone.trim() && (digits.length < 8 || digits.length > 13)) return setErr('رقم التليفون غير صحيح');
    const mv = ef.monthly_value.trim() === '' ? null : Number(String(ef.monthly_value).replace(',', '.'));
    if (mv !== null && !Number.isFinite(mv)) return setErr('قيمة الشهر لازم تكون رقم');
    const vpm = ef.visits_per_month.trim() === '' ? null : parseInt(ef.visits_per_month, 10);
    if (vpm !== null && (!Number.isFinite(vpm) || vpm < 1 || vpm > 10)) return setErr('عدد الزيارات من 1 إلى 10');
    const { error: e } = await supabase.from('contracts_contracts').update({
      customer_name: ef.customer_name.trim(), phone: ef.phone.trim() || null, address: ef.address.trim() || null,
      details: ef.details.trim() || null,
      monthly_value: mv, visits_per_month: vpm, next_visit_date: ef.next_visit_date || null,
    }).eq('id', contract.id);
    if (e) return setErr(e.message);
    setEditing(false);
    onSaved?.();
  };

  const load = useCallback(async () => {
    const [u, v] = await Promise.all([
      supabase.from('contracts_units').select('*').eq('contract_id', contract.id).order('created_at'),
      supabase.from('contracts_visits').select('*, contracts_visit_units(*)').eq('contract_id', contract.id).order('scheduled_date', { ascending: false }),
    ]);
    setUnits(u.data || []); setVisits(v.data || []);
    const m: Record<string, any[]> = {}; (v.data || []).forEach((x: any) => { m[x.id] = x.contracts_visit_units || []; }); setVunits(m);
  }, [contract.id]);
  useEffect(() => { load(); }, [load]);

  const addVisit = async () => {
    setErr('');
    if (!techId) return setErr('اختر الفني');
    const activeIds = units.filter(u => u.active !== false).map(u => u.id);
    const chosen = picked === null ? activeIds : picked.filter(id => activeIds.includes(id));
    if (chosen.length === 0) return setErr('اختر وحدة واحدة على الأقل');
    const unitIds = chosen.length === activeIds.length ? null : chosen; // الكل = null (زي الزيارات القديمة)
    const tech = technicians.find(t => String(t.id) === techId);
    const { error: e } = await supabase.from('contracts_visits').insert({ contract_id: contract.id, scheduled_date: date, technician_id: Number(techId), unit_ids: unitIds });
    if (e) return setErr(e.message);
    // إشعار للفني بالتعيين (نفس نمط الأوردرات، غير عاجل)
    try { await supabase.from('notifications').insert({ action: 'contract_visit_assigned', details: `زيارة عقد جديدة: ${contract.customer_name} - ${contract.title}\nالتاريخ: ${date}\nالفني: ${tech?.name || ''}`, user_name: tech?.name || '', created_at: new Date().toISOString() }); } catch { /* غير حرج */ }
    setPicked(null); load();
  };
  const addUnit = async () => {
    const [label, hp, location] = newUnit.split(/[,،]/).map(s => s.trim()); if (!label) return;
    const n = parseFloat(String(hp || '').replace(',', '.'));
    const { error: e } = await supabase.from('contracts_units').insert({ contract_id: contract.id, label, unit_type: 'تكييف', capacity_hp: Number.isFinite(n) ? n : null, location: location || null });
    if (e) setErr(e.message); else { setNewUnit(''); load(); }
  };
  const cancelVisit = async (id: string) => { if (window.confirm('إلغاء الزيارة؟')) { await supabase.from('contracts_visits').update({ status: 'cancelled' }).eq('id', id); load(); } };
  const techName = (id: any) => technicians.find(t => t.id === id)?.name || '-';
  const unitLabel = (id: string) => units.find(u => u.id === id)?.label || '-';
  const tpl: any[] = contract.checklist_template || [];
  // عدد زيارات كل وحدة في الشهر الحالي (المطلوب مرتين)
  const monthKey = new Date().toISOString().slice(0, 7);
  const monthCount: Record<string, number> = {};
  visits.filter(v => v.status === 'done' && String(v.completed_at || v.scheduled_date || '').slice(0, 7) === monthKey)
    .forEach(v => (vunits[v.id] || []).forEach((vu: any) => { monthCount[vu.unit_id] = (monthCount[vu.unit_id] || 0) + 1; }));
  // «زيارة الشهر»: تملّي التاريخ والوحدات وآخر فني فقط — الإنشاء لسه محتاج ضغطة «تعيين الزيارة»
  const fillMonthVisit = () => {
    const lastTech = visits.find(v => v.technician_id)?.technician_id;
    setDate(todayCairo());
    setPicked(null);
    if (lastTech) setTechId(String(lastTech));
    setErr('');
  };
  const isPicked = (id: string) => picked === null ? true : picked.includes(id);
  const togglePick = (id: string) => {
    const activeIds = units.filter(u => u.active !== false).map(u => u.id);
    const cur = picked === null ? activeIds : picked;
    setPicked(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <button onClick={onBack} className={`${btn} bg-slate-800 text-slate-200`}>← رجوع</button>
      <div className={box}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-white">{contract.customer_name}</h2>
            <p className="text-sm text-slate-300">{contract.title}</p>
            <p className="text-xs text-slate-400 mt-1">{contract.phone || 'بدون تليفون'} · {contract.address || 'بدون عنوان'}</p>
            <p className="text-xs text-slate-300 mt-1">قيمة الشهر: <b>{contract.monthly_value != null ? `${Number(contract.monthly_value).toLocaleString('ar-EG')} ج.م` : 'غير محددة'}</b> · الزيارات: <b>{contract.visits_per_month != null ? contract.visits_per_month : '—'}</b> في الشهر</p>
            <p className={`text-xs mt-1 ${contract.next_visit_date && String(contract.next_visit_date).slice(0, 10) <= todayCairo() ? 'text-rose-300 font-bold' : 'text-slate-300'}`}>الزيارة القادمة: {contract.next_visit_date ? String(contract.next_visit_date).slice(0, 10) : 'غير محددة'}{contract.next_visit_date && String(contract.next_visit_date).slice(0, 10) <= todayCairo() ? ' · مستحقة' : ''}</p>
          </div>
          <button type="button" onClick={() => setEditing(v => !v)} className={`${btn} bg-slate-800 text-orange-200`}>{editing ? 'إغلاق التعديل' : 'تعديل بيانات العقد'}</button>
        </div>
        {editing && <div className="mt-3 space-y-2 rounded-lg border border-slate-700 p-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <input className={input} placeholder="اسم العميل *" value={ef.customer_name} onChange={e => setE('customer_name', e.target.value)} />
            <input className={input} inputMode="tel" placeholder="التليفون (بيستخدمه زر الواتساب)" value={ef.phone} onChange={e => setE('phone', e.target.value)} />
            <input className={input} placeholder="العنوان / الموقع" value={ef.address} onChange={e => setE('address', e.target.value)} />
            <input className={input} inputMode="decimal" placeholder="قيمة الشهر (ج.م)" value={ef.monthly_value} onChange={e => setE('monthly_value', e.target.value)} />
            <input className={input} inputMode="numeric" placeholder="عدد الزيارات في الشهر" value={ef.visits_per_month} onChange={e => setE('visits_per_month', e.target.value)} />
            <input type="date" className={input} value={ef.next_visit_date} onChange={e => setE('next_visit_date', e.target.value)} />
          </div>
          <textarea className={input} rows={4} placeholder="تفاصيل العقد (بنود وشروط العقد — تظهر في صفحة العقد)" value={ef.details} onChange={e => setE('details', e.target.value)} />
          <p className="text-[11px] text-slate-400">«الزيارة القادمة» بتظهر في «مطلوب الآن» في اللوحة لما يحين تاريخها.</p>
          <button type="button" onClick={saveEdit} className={`${btn} bg-orange-600 text-white`}>حفظ بيانات العقد</button>
        </div>}
        {err && editing && <p className="text-sm text-rose-300 mt-2">{err}</p>}
        {contract.details && <p className="text-sm text-slate-300 mt-2 whitespace-pre-line">{contract.details}</p>}
        {contract.internal_notes && <p className="text-xs text-amber-300 mt-2">ملاحظة داخلية: {contract.internal_notes}</p>}
      </div>
      <div className={box}>
        <h3 className="font-bold text-white mb-2">الوحدات ({units.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm text-slate-200">{units.map(u => <div key={u.id}>• {u.label}{u.capacity_hp ? ` · ${u.capacity_hp} حصان` : ''}{u.location ? ` · ${u.location}` : ''} <span className={(monthCount[u.id] || 0) >= 2 ? 'text-emerald-300 text-xs' : 'text-amber-300 text-xs'}>· زيارات الشهر {monthCount[u.id] || 0}/2</span></div>)}</div>
        <div className="flex gap-2 mt-3"><input className={input} placeholder="وحدة جديدة: الاسم، الحصان، المكان" value={newUnit} onChange={e => setNewUnit(e.target.value)} /><button onClick={addUnit} className={`${btn} bg-slate-800 text-white`}>إضافة</button></div>
      </div>
      <div className={box}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <h3 className="font-bold text-white">زيارة جديدة</h3>
          <button type="button" onClick={fillMonthVisit} className={`${btn} bg-slate-800 text-orange-200`}>زيارة الشهر</button>
        </div>
        <p className="text-[11px] text-slate-400 mb-2">«زيارة الشهر» بتملّي التاريخ النهاردة وكل الوحدات النشطة وآخر فني — راجعها واضغط «تعيين الزيارة» عشان تتسجل.</p>
        <div className="flex flex-wrap gap-2">
          <input type="date" className={`${input} !w-auto`} value={date} onChange={e => setDate(e.target.value)} />
          <select className={`${input} !w-auto`} value={techId} onChange={e => setTechId(e.target.value)}><option value="">اختر الفني</option>{technicians.filter(t => t.is_active !== false).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <button onClick={addVisit} className={`${btn} bg-orange-600 text-white`}>تعيين الزيارة</button>
        </div>
        <p className="text-xs text-slate-400 mt-3 mb-1">وحدات الزيارة ({picked === null ? units.filter(u => u.active !== false).length : picked.length} من {units.filter(u => u.active !== false).length})</p>
        <div className="flex gap-3 mb-1 text-xs"><button className="text-orange-300" onClick={() => setPicked(null)}>تحديد الكل</button><button className="text-orange-300" onClick={() => setPicked([])}>إلغاء الكل</button></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm text-slate-200">
          {units.filter(u => u.active !== false).map(u => (
            <label key={u.id} className="flex items-center gap-2"><input type="checkbox" checked={isPicked(u.id)} onChange={() => togglePick(u.id)} />{u.label}{u.location ? ` · ${u.location}` : ''}<span className="text-xs text-slate-400">({monthCount[u.id] || 0}/2)</span></label>
          ))}
        </div>
        {err && <p className="text-sm text-rose-300 mt-2">{err}</p>}
      </div>
      <ContractInvoices contract={contract} userRole={userRole} />
      <div className={box}>
        <h3 className="font-bold text-white mb-2">سجل الزيارات ({visits.length})</h3>
        <div className="space-y-2">
          {visits.length === 0 && <p className="text-sm text-slate-400">لا توجد زيارات.</p>}
          {visits.map(v => (
            <div key={v.id} className="rounded-lg border border-slate-700 p-3">
              <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-200">
                <span>{v.scheduled_date} · {techName(v.technician_id)}</span>
                <span className={v.status === 'done' ? 'text-emerald-300' : v.status === 'cancelled' ? 'text-slate-400' : 'text-orange-300'}>{v.status === 'done' ? 'تمت' : v.status === 'cancelled' ? 'ملغاة' : 'مجدولة'}</span>
              </div>
              {v.status === 'done' && <>
                <p className="text-xs text-slate-300 mt-1">تمت: {fmt(v.completed_at)} · استقبله: {v.onsite_person || '-'}</p>
                <p className="text-xs mt-1 text-slate-300">{v.customer_confirmed_at ? <span className="text-emerald-300">العميل أكد{v.customer_rating ? ` · التقييم ${v.customer_rating}/5` : ''}{v.customer_comment ? ` · ${v.customer_comment}` : ''}</span> : 'العميل لم يؤكد بعد'}</p>
                {v.public_token && !v.token_revoked_at && <div className="flex flex-wrap gap-3 mt-1 text-xs">
                  <a className="text-emerald-300 font-bold" target="_blank" rel="noreferrer" href={visitWaUrl(contract, v)}>إرسال للعميل على واتساب</a>
                  <button className="text-orange-300" onClick={() => { const u = visitUrl(v.public_token); navigator.clipboard?.writeText(u).catch(() => window.prompt('انسخ الرابط', u)); }}>نسخ الرابط</button>
                </div>}
                <button className="text-xs text-orange-300 mt-1" onClick={() => setOpen(open === v.id ? null : v.id)}>{open === v.id ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}</button>
                {open === v.id && <div className="mt-2 space-y-2 text-xs text-slate-200">
                  {v.internal_note && <p>ملاحظة الفني: {v.internal_note}</p>}
                  {(vunits[v.id] || []).map((vu: any) => {
                    const ck = vu.checklist || {};
                    const issues = tpl.flatMap((s: any) => s.items.filter((i: string) => ck[itemKey(s.section, i)] === 'issue'));
                    return <div key={vu.id} className="rounded bg-slate-950 p-2"><b>{unitLabel(vu.unit_id)}</b> · {vu.result === 'issue' ? 'تحتاج متابعة' : 'تمت'}
                      {issues.length > 0 && <div className="text-amber-300">ملاحظات: {issues.join('، ')}</div>}{vu.note && <div>{vu.note}</div>}</div>;
                  })}
                </div>}
              </>}
              {v.status === 'scheduled' && <button className="text-xs text-rose-300 mt-1" onClick={() => cancelVisit(v.id)}>إلغاء الزيارة</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// فواتير العقد: رابط خاص لكل فاتورة (ليس رابطاً دائماً)، يمكن إلغاؤه. العميل يرى النتيجة العامة فقط.
const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toLocaleDateString('en-CA'); };
const monthEnd = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).toLocaleDateString('en-CA'); };
const visitUrl = (token: string) => `${window.location.origin}/invoice?v=${token}`;
const visitWaUrl = (contract: any, v: any) => {
  const phone = String(contract.phone || '').replace(/\D/g, '').replace(/^0/, '');
  const text = `أهلاً ${contract.customer_name}\nتمت زيارة الصيانة بتاريخ ${v.scheduled_date}.\nتفاصيل الزيارة وتأكيدها وتقييمها من هنا:\n${visitUrl(v.public_token)}\nشكراً لثقتكم، صيانة جايد.`;
  return `https://wa.me/${phone.startsWith('20') ? phone : '20' + phone}?text=${encodeURIComponent(text)}`;
};
const invoiceUrl = (token: string) => `${window.location.origin}/invoice?c=${token}`;

// رقم واتساب دولي من رقم العقد المحلي (01149025440 ← 201149025440)
const waNumber = (phone?: string | null) => {
  const d = String(phone || '').replace(/\D/g, '').replace(/^00/, '');
  if (!d) return '';
  if (d.startsWith('20')) return d;
  return d.startsWith('0') ? '20' + d.slice(1) : '20' + d;
};
// رسالة واتساب جاهزة لفاتورة العقد. بتتبعت يدوياً من البرنامج، مفيش أي إرسال أوتوماتيك.
const invoiceWaText = (contract: any, i: any) => {
  const total = Number(i.total || 0).toLocaleString('en-US');
  const period = `${i.period_from || ''} ← ${i.period_to || ''}`;
  const no = i.invoice_no ? `فاتورة رقم ${i.invoice_no}\n` : '';
  return `أهلاً ${contract.customer_name}\n${no}فاتورة عقد ${contract.title}\nالفترة: ${period}\nالإجمالي: ${total} ج.م\nتفاصيل الفاتورة من هنا:\n${invoiceUrl(i.public_token)}\nشكراً لثقتكم، Maintenance Guide.`;
};
const invoiceWaHref = (contract: any, i: any) => `https://wa.me/${waNumber(contract.phone)}?text=${encodeURIComponent(invoiceWaText(contract, i))}`;

function ContractInvoices({ contract, userRole }: { contract: any; userRole?: string | null }) {
  const [list, setList] = useState<any[]>([]);
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(monthEnd());
  const [linesText, setLinesText] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');
  const [techCost, setTechCost] = useState<Record<string, string>>({});
  const [includeSub, setIncludeSub] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createdMsg, setCreatedMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');
  const waPhone = waNumber(contract.phone);

  const load = useCallback(async () => {
    const { data } = await supabase.from('contracts_invoices').select('*').eq('contract_id', contract.id).order('created_at', { ascending: false });
    setList(data || []);
  }, [contract.id]);
  useEffect(() => { load(); }, [load]);

  // بند الاشتراك بيتولّد من بيانات العقد (قيمة الشهر + عدد الزيارات)، والزيارات الإضافية بتتكتب بإيد.
  const subValue = Number(contract.monthly_value || 0);
  const unitCount = (contract.contracts_units || []).length;
  const subLine = subValue > 0 ? `صيانة دورية - ${unitCount || 'كل'} وحدة، ${Number(contract.visits_per_month || 2)} زيارة` : '';
  const create = async () => {
    setErr('');
    const lines: any[] = [];
    if (includeSub && subValue > 0) {
      lines.push({ section: 'الاشتراك الشهري' });
      lines.push({ description: subLine, amount: subValue });
    }
    const isSection = (l: any) => typeof l.section === 'string';
    // سطر يبدأ بـ # = عنوان قسم (بدون مبلغ). باقي السطور بنود إضافية (الوصف، المبلغ).
    const extra: any[] = linesText.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      if (l.startsWith('#')) return { section: l.replace(/^#+\s*/, '') };
      const [description, amt] = l.split(/[,،]/).map(x => x.trim());
      return { description, amount: parseFloat(String(amt || '').replace(',', '.')) };
    });
    if (extra.some(l => !isSection(l) && (!l.description || !Number.isFinite(l.amount)))) return setErr('اكتب كل بند في سطر: الوصف، المبلغ (وسطر يبدأ بـ # عنوان قسم)');
    lines.push(...extra);
    if (!lines.some(l => !isSection(l))) return setErr('مفيش بنود: فعّل بند الاشتراك أو اكتب بند إضافي');
    const total = lines.reduce((a, l) => a + (Number.isFinite(l.amount) ? l.amount : 0), 0);
    // فاتورة واحدة لكل عقد في نفس الفترة: فاتورة ديسمبر ٥٠٠٠ موجودة بالفعل ومينفعش تتكرر
    const { data: dup } = await supabase.from('contracts_invoices').select('id,invoice_no').eq('contract_id', contract.id).eq('period_from', from).eq('period_to', to).limit(1);
    if (dup && dup.length) return setErr(`فيه فاتورة بالفعل لنفس الفترة${dup[0].invoice_no ? ` (رقم ${dup[0].invoice_no})` : ''} — راجع الفاتورة الموجودة بدل ما تعمل واحدة تانية.`);
    setCreating(true); setCreatedMsg('');
    try {
      // رقم الفاتورة بيتولد من الداتابيز نفسها (default nextval + unique index)، مش من الشاشة
      const { data: row, error: e } = await supabase.from('contracts_invoices')
        .insert({ contract_id: contract.id, period_from: from, period_to: to, lines, total })
        .select('id,invoice_no').single();
      if (e) {
        if (String((e as any).code) === '23505') setErr('مش مسموح بفاتورتين لنفس العقد في نفس الفترة، أو رقم فاتورة مكرر — راجع الفواتير الموجودة.');
        else setErr(e.message);
        return;
      }
      setLinesText('');
      if (row && row.invoice_no) setCreatedMsg(`تم إنشاء الفاتورة رقم ${row.invoice_no}`);
      load();
    } finally { setCreating(false); }
  };
  const revoke = async (id: string) => {
    if (!window.confirm('إلغاء رابط الفاتورة؟ العميل لن يستطيع فتحه بعد ذلك.')) return;
    await supabase.from('contracts_invoices').update({ token_revoked_at: new Date().toISOString() }).eq('id', id); load();
  };
  // قيد الخزنة لفاتورة العقد: نصيب/مصاريف الفني مبلغ يدوي اختياري، والباقي حصة الشركة.
  // القيد يتسجل مرة واحدة لكل فاتورة (بعلامة [ci:ID])، ويتشال لو التحصيل اتشال.
  const invoiceToken = (id: any) => `[ci:${id}]`;
  const togglePaid = async (i: any) => {
    if (busy) return;
    // قيد الخزنة يتكتب فقط عند اعتماد التحصيل ومن حساب مدير/أدمن
    if (userRole !== 'admin' && userRole !== 'manager') { setErr('اعتماد التحصيل للمدير فقط'); return; }
    const total = Number(i.total) || 0;
    const rawCost = Number(String(techCost[i.id] ?? i.technician_cost ?? 0).replace(',', '.')) || 0;
    const techCostValue = Math.max(0, Math.round(rawCost * 100) / 100);
    const companyShare = Math.round((total - techCostValue) * 100) / 100;
    if (!i.paid) {
      if (techCostValue > total) { setErr('نصيب الفني أكبر من إجمالي الفاتورة، عدّله الأول'); return; }
      const ok = window.confirm(`تأكيد تحصيل فاتورة ${total.toLocaleString('ar-EG')} ج.م؟\n\n` +
        `نصيب/مصاريف الفني: ${techCostValue.toLocaleString('ar-EG')} ج.م\n` +
        `حصة الشركة اللي هتدخل الخزنة: ${companyShare.toLocaleString('ar-EG')} ج.م`);
      if (!ok) return;
    } else if (!window.confirm('إلغاء التحصيل؟ هيتشال قيد الخزنة المرتبط بالفاتورة.')) return;
    setBusy(i.id); setErr('');
    try {
      const token = invoiceToken(i.id);
      const existing: any[] = await authedFetch(`cash_ledger?select=id&description=ilike.*${encodeURIComponent(token)}*`);
      if (i.paid) {
        for (const row of existing || []) await authedFetch(`cash_ledger?id=eq.${row.id}`, { method: 'DELETE' });
        const { error } = await supabase.from('contracts_invoices').update({ paid: false }).eq('id', i.id);
        if (error) throw error;
      } else {
        if (companyShare > 0 && !existing?.length) {
          const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
          const desc = `أرباح شركة من عقد ${contract.customer_name} (${i.period_from} ← ${i.period_to})` +
            (techCostValue > 0 ? ` · نصيب الفني ${techCostValue} ج.م` : '') + ` ${token}`;
          await authedFetch('cash_ledger', { method: 'POST', body: JSON.stringify({ type: 'income', amount: companyShare, description: desc, date: today }) });
        }
        const { error } = await supabase.from('contracts_invoices').update({ paid: true, technician_cost: techCostValue, company_share: companyShare }).eq('id', i.id);
        if (error) throw error;
      }
      load();
    } catch (e: any) {
      setErr(`تعذر تحديث التحصيل: ${e?.message || 'خطأ غير معروف'}`);
    } finally { setBusy(''); }
  };
  // نسخ نص رسالة الواتساب (نفس الرسالة اللي زر «إرسال واتساب» بيفتحها)
  const copyMsg = async (i: any) => {
    const text = invoiceWaText(contract, i);
    try { await navigator.clipboard.writeText(text); setCopiedMsg(i.id); setTimeout(() => setCopiedMsg(''), 2000); } catch { window.prompt('انسخ الرسالة', text); }
  };
  const copy = async (i: any) => {
    try { await navigator.clipboard.writeText(invoiceUrl(i.public_token)); setCopied(i.id); setTimeout(() => setCopied(''), 2000); } catch { window.prompt('انسخ الرابط', invoiceUrl(i.public_token)); }
  };

  return (
    <div className={box}>
      <h3 className="font-bold text-white mb-2">فاتورة العميل ({list.length})</h3>
      <p className="text-xs text-slate-400 mb-2">كل فاتورة لها رابط خاص. العميل يرى البنود والإجمالي ونتيجة الزيارات العامة فقط، وليس ملاحظات الفني.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        <input type="date" className={`${input} !w-auto`} value={from} onChange={e => setFrom(e.target.value)} />
        <input type="date" className={`${input} !w-auto`} value={to} onChange={e => setTo(e.target.value)} />
      </div>
      {subValue > 0 && <label className="flex items-center gap-2 text-xs text-slate-200 mb-2"><input type="checkbox" checked={includeSub} onChange={e => setIncludeSub(e.target.checked)} />تضمين بند الاشتراك: {subLine} — {subValue.toLocaleString('ar-EG')} ج.م</label>}
      {subValue <= 0 && <p className="text-xs text-amber-300 mb-2">قيمة الشهر مش محددة في العقد — اضغط «تعديل بيانات العقد» واكتبها عشان بند الاشتراك يتولّد أوتوماتيك.</p>}
      <textarea className={input} rows={3} placeholder={'بنود إضافية (اختياري): سطر لكل بند الوصف، المبلغ\nسطر يبدأ بـ # = عنوان قسم\nمثال:\n# صيانات خارج العقد\nتغيير مواسير وحدة، 1500'} value={linesText} onChange={e => setLinesText(e.target.value)} />
      <button onClick={create} disabled={creating} className={`${btn} bg-orange-600 text-white mt-2 disabled:opacity-60`}>{creating ? 'جاري الإنشاء...' : 'إنشاء فاتورة ورابط'}</button>
      {createdMsg && <p className="text-xs font-bold text-emerald-300 mt-2">{createdMsg}</p>}
      {err && <p className="text-sm text-rose-300 mt-2">{err}</p>}
      <div className="mt-3 space-y-2">
        {list.map(i => {
          const revoked = !!i.token_revoked_at;
          return (
            <div key={i.id} className="rounded-lg border border-slate-800 p-2 text-sm">
              <div className="flex justify-between gap-2"><span>{i.invoice_no ? `فاتورة #${i.invoice_no} · ` : ''}{i.period_from} ← {i.period_to}</span><span className="font-bold">{Number(i.total || 0).toLocaleString('ar-EG')} ج.م</span></div>
              <div className="flex flex-wrap gap-3 mt-1 text-xs">
                <span className={revoked ? 'text-rose-300' : 'text-emerald-300'}>{revoked ? 'الرابط ملغي' : 'الرابط شغال'}</span>
                <button className="text-orange-300" onClick={() => togglePaid(i)} disabled={!!busy}>{busy === i.id ? 'جاري التنفيذ...' : (i.paid ? 'مدفوعة (اضغط للتراجع)' : 'غير مدفوعة (اضغط للتحصيل)')}</button>
                {!i.paid && (
                  <input inputMode="decimal" className="bg-slate-950 border border-slate-700 text-white rounded px-2 py-1 text-xs w-32" placeholder="نصيب/مصاريف الفني" value={techCost[i.id] ?? (i.technician_cost ? String(i.technician_cost) : '')} onChange={e => setTechCost(p => ({ ...p, [i.id]: e.target.value }))} />
                )}
                {i.paid && <span className="text-slate-400">نصيب الفني: {Number(i.technician_cost || 0).toLocaleString('ar-EG')} ج.م · دخل الخزنة: {Number(i.company_share ?? (Number(i.total || 0) - Number(i.technician_cost || 0))).toLocaleString('ar-EG')} ج.م</span>}
                {!revoked && <button className="text-orange-300" onClick={() => copy(i)}>{copied === i.id ? 'تم النسخ' : 'نسخ الرابط'}</button>}
                {!revoked && (waPhone
                  ? <a className="rounded-md bg-orange-600 text-white px-2 py-0.5 font-bold hover:bg-orange-500" target="_blank" rel="noreferrer" href={invoiceWaHref(contract, i)}>إرسال واتساب</a>
                  : <button type="button" disabled title="رقم تليفون العميل غير مسجل — أضفه من بيانات العقد أولاً" className="rounded-md bg-slate-800 text-slate-500 px-2 py-0.5 font-bold cursor-not-allowed">إرسال واتساب</button>)}
                {!revoked && <button className="text-orange-300" onClick={() => copyMsg(i)}>{copiedMsg === i.id ? 'تم نسخ الرسالة' : 'نسخ الرسالة'}</button>}
                {!revoked && !waPhone && <span className="text-amber-300">رقم تليفون العميل غير مسجل، الزر معطّل — أضف الرقم من بيانات العقد</span>}
                {!revoked && <button className="text-rose-300" onClick={() => revoke(i.id)}>إلغاء الرابط</button>}
                {i.last_viewed_at && <span className="text-slate-400">آخر فتح: {fmt(i.last_viewed_at)}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
