import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// صفحة العميل لفاتورة عقد صيانة: رابط خاص لكل فاتورة، يُقرأ من دالة get_public_contract_invoice فقط.
// تعرض النتيجة العامة فقط: لا ملاحظات الفني ولا الملاحظات الداخلية ولا تفاصيل كل وحدة.
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString('ar-EG', { dateStyle: 'medium' }) : '-');
const money = (n: any) => `${Number(n || 0).toLocaleString('ar-EG')} ج.م`;

export default function ContractInvoicePublic({ token }: { token: string }) {
  const [data, setData] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'none'>('loading');
  const [invoiceNo, setInvoiceNo] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.rpc('get_public_contract_invoice', { p_token: token }).then(({ data: d, error }) => {
      if (!alive) return;
      if (error || !d) setState('none'); else { setData(d); setState('ok'); }
    });
    // رقم الفاتورة المتسلسل من دالة منفصلة (إضافية، مش بتلمس الدالة القديمة)
    supabase.rpc('get_contract_invoice_no', { p_token: token }).then(({ data: n }) => {
      if (alive) setInvoiceNo(typeof n === 'number' ? n : null);
    });
    return () => { alive = false; };
  }, [token]);

  const shell = 'min-h-screen bg-[#f6efe3] text-stone-900 p-4 flex justify-center';
  const card = 'bg-white rounded-2xl border border-stone-200 shadow-sm p-4';
  if (state === 'loading') return <div dir="rtl" className={shell}><p className="mt-10 text-stone-600">جاري التحميل...</p></div>;
  if (state === 'none') return (
    <div dir="rtl" className={shell}><div className={`${card} mt-10 h-fit max-w-md w-full text-center`}>
      <h1 className="font-black text-lg">الرابط غير متاح</h1>
      <p className="text-sm text-stone-600 mt-2">هذا الرابط غير صحيح أو تم إلغاؤه. للاستفسار تواصل مع صيانة جايد.</p>
    </div></div>
  );

  const lines: any[] = Array.isArray(data.lines) ? data.lines : [];
  const visits: any[] = data.visits || [];
  const units: any[] = data.units || [];
  return (
    <div dir="rtl" className={shell}>
      <div className="w-full max-w-md space-y-3">
        <div className={card}>
          <p className="text-xs font-bold text-orange-700">Maintenance Guide · صيانة جايد</p>
          <h1 className="font-black text-xl mt-1">فاتورة عقد الصيانة</h1>
          <p className="text-sm mt-2">{data.customer}</p>
          <p className="text-sm text-stone-600">{data.contract}</p>
          {invoiceNo != null && <p className="text-xs font-bold text-stone-700 mt-1">فاتورة رقم {invoiceNo}</p>}
          <p className="text-xs text-stone-500 mt-1">الفترة: {fmtDate(data.period_from)} إلى {fmtDate(data.period_to)}</p>
        </div>

        <div className={card}>
          <h2 className="font-black mb-2">البنود</h2>
          {lines.length === 0 ? <p className="text-sm text-stone-500">-</p> : lines.map((l, i) => (
            l.section ? (
              <p key={i} className={`text-sm font-black text-stone-900 border-b-2 border-orange-300 pb-1 ${i === 0 ? 'mb-1' : 'mt-4 mb-1'}`}>{l.section}</p>
            ) : (
              <div key={i} className="flex justify-between gap-2 text-sm py-1 border-b border-stone-100 last:border-0">
                <span>{l.description}</span><span className="font-bold">{money(l.amount)}</span>
              </div>
            )
          ))}
          <div className="flex justify-between mt-3 pt-2 border-t border-stone-300 font-black">
            <span>الإجمالي</span><span>{money(data.total)}</span>
          </div>
          <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${data.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'}`}>{data.paid ? 'مدفوعة' : 'غير مدفوعة'}</p>
        </div>

        <div className={card}>
          <h2 className="font-black mb-2">الزيارات في هذه الفترة ({visits.length})</h2>
          {visits.length === 0 ? <p className="text-sm text-stone-500">لا توجد زيارات منتهية في هذه الفترة.</p> : visits.map((v, i) => {
            const vu: any[] = v.units || [];
            const issues = vu.filter(x => x.result === 'issue').length;
            return (
              <div key={i} className="text-sm py-2 border-b border-stone-100 last:border-0">
                <p className="font-bold">{fmtDate(v.date)}</p>
                <p className="text-stone-700">تمت صيانة {vu.length} وحدة{issues > 0 ? ` · ${issues} تحتاج متابعة` : ' · لا توجد ملاحظات'}</p>
                {v.onsite_person && <p className="text-xs text-stone-500">المستقبل في الموقع: {v.onsite_person}</p>}
                {v.customer_note && <p className="text-xs text-stone-600 mt-1">{v.customer_note}</p>}
              </div>
            );
          })}
        </div>

        {units.length > 0 && (
          <div className={card}>
            <h2 className="font-black mb-2">الوحدات ({units.length})</h2>
            {units.map((u, i) => <p key={i} className="text-sm py-0.5">{u.label}{u.hp ? ` · ${u.hp} حصان` : ''}{u.location ? ` · ${u.location}` : ''}</p>)}
          </div>
        )}
      </div>
    </div>
  );
}
