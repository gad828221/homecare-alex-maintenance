import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// صفحة العميل لزيارة عقد صيانة واحدة: رابط خاص لكل زيارة، يُقرأ ويُكتب فقط من دالتين آمنتين بالتوكن.
// تعرض النتيجة العامة فقط: لا ملاحظات الفني الداخلية ولا بنود الفحص التفصيلية.
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString('ar-EG', { dateStyle: 'long' }) : '-');

export default function ContractVisitPublic({ token }: { token: string }) {
  const [data, setData] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'none'>('loading');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => supabase.rpc('get_public_contract_visit', { p_token: token }).then(({ data: d, error }) => {
    if (error || !d) setState('none'); else { setData(d); setState('ok'); }
  });
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  const send = async (confirmOnly: boolean) => {
    if (!confirmOnly && rating < 1) return setMsg('اختر عدد النجوم أولاً.');
    setBusy(true); setMsg('');
    const { data: res, error } = await supabase.rpc('submit_contract_visit_feedback', {
      p_token: token, p_confirm: true, p_rating: confirmOnly ? null : rating, p_comment: confirmOnly ? null : (comment.trim() || null),
    });
    setBusy(false);
    if (error || res === 'invalid') return setMsg('تعذر الإرسال، حاول مرة أخرى أو تواصل معنا.');
    if (res === 'duplicate') setMsg('تم تأكيد هذه الزيارة من قبل. شكراً لك.');
    await load();
  };

  const shell = 'min-h-screen bg-[#f6efe3] text-stone-900 p-4 flex justify-center';
  const card = 'bg-white rounded-2xl border border-stone-200 shadow-sm p-4';
  if (state === 'loading') return <div dir="rtl" className={shell}><p className="mt-10 text-stone-600">جاري التحميل...</p></div>;
  if (state === 'none') return (
    <div dir="rtl" className={shell}><div className={`${card} mt-10 h-fit max-w-md w-full text-center`}>
      <h1 className="font-black text-lg">الرابط غير متاح</h1>
      <p className="text-sm text-stone-600 mt-2">هذا الرابط غير صحيح أو تم إلغاؤه. للاستفسار تواصل مع صيانة جايد.</p>
    </div></div>
  );

  const units: any[] = data.units || [];
  const issues = units.filter(u => u.result === 'issue').length;
  const confirmed = !!data.confirmed_at;
  return (
    <div dir="rtl" className={shell}>
      <div className="w-full max-w-md space-y-3">
        <div className={card}>
          <p className="text-xs font-bold text-orange-700">Maintenance Guide · صيانة جايد</p>
          <h1 className="font-black text-xl mt-1">زيارة الصيانة</h1>
          <p className="text-sm mt-2">{data.customer}</p>
          <p className="text-sm text-stone-600">{data.contract}</p>
          <p className="text-xs text-stone-500 mt-1">تاريخ الزيارة: {fmtDate(data.date)}</p>
          {data.onsite_person && <p className="text-xs text-stone-500">المستقبل في الموقع: {data.onsite_person}</p>}
        </div>

        <div className={card}>
          <h2 className="font-black mb-2">الوحدات التي تمت صيانتها ({units.length})</h2>
          {units.map((u, i) => (
            <div key={i} className="flex justify-between gap-2 text-sm py-1 border-b border-stone-100 last:border-0">
              <span>{u.label}{u.hp ? ` · ${u.hp} حصان` : ''}{u.location ? ` · ${u.location}` : ''}</span>
              <span className={u.result === 'issue' ? 'text-orange-700 font-bold' : 'text-emerald-700 font-bold'}>{u.result === 'issue' ? 'تحتاج متابعة' : 'تمت'}</span>
            </div>
          ))}
          <p className="text-xs text-stone-600 mt-2">{issues > 0 ? `${issues} وحدة تحتاج متابعة، وسنتواصل معك.` : 'لا توجد ملاحظات.'}</p>
          {data.customer_note && <p className="text-xs text-stone-600 mt-1">{data.customer_note}</p>}
        </div>

        <div className={card}>
          {confirmed ? (
            <div className="text-center">
              <h2 className="font-black text-emerald-800">تم تأكيد الزيارة، شكراً لك ✓</h2>
              {data.rating ? <p className="text-sm mt-1">تقييمك: {'★'.repeat(data.rating)}{'☆'.repeat(5 - data.rating)}</p> : null}
            </div>
          ) : (
            <>
              <h2 className="font-black mb-2">تأكيد الزيارة وتقييمها</h2>
              <button disabled={busy} onClick={() => send(true)} className="w-full rounded-xl bg-[#17130e] text-white py-3 font-black text-sm">تمت الزيارة بشكل مناسب ✓</button>
              <p className="text-xs text-stone-500 text-center my-2">أو قيّم الزيارة</p>
              <div className="flex justify-center gap-1 text-3xl" dir="ltr">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" aria-label={`${n}`} onClick={() => setRating(n)} className={n <= rating ? 'text-orange-500' : 'text-stone-300'}>★</button>
                ))}
              </div>
              <textarea className="w-full mt-2 rounded-lg border border-stone-300 px-3 py-2 text-sm" rows={2} maxLength={500} placeholder="تعليق (اختياري)" value={comment} onChange={e => setComment(e.target.value)} />
              <button disabled={busy} onClick={() => send(false)} className="w-full mt-2 rounded-xl bg-[#f07a1a] text-[#1c1610] py-3 font-black text-sm">إرسال التقييم</button>
              <p className="text-xs text-stone-500 mt-2">يمكن التأكيد مرة واحدة فقط لكل زيارة.</p>
            </>
          )}
          {msg && <p className="text-sm text-orange-800 mt-2 text-center">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
