import { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import { openWhatsAppDirectly } from '../utils/whatsapp';
import { Download, Printer, Send, Copy, Check, Link, ShieldCheck, MessageCircle, Clock, Star, Edit2, Save, X } from "lucide-react";

const supabaseUrl = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhqcm5mc2R2cnJ3Z3lwcHFod21sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyNjMwNjgsImV4cCI6MjA5MDgzOTA2OH0.1l5C5QnWP-BfqM3GRyAXskkj9JvrlD2ucOtnUkgRVKE';
import { authedHeaders } from '../lib/authedFetch';
import { supabase } from '../lib/supabaseClient';
import ContractInvoicePublic from './ContractInvoicePublic';
import ContractVisitPublic from './ContractVisitPublic';
import InvoiceQr from '../components/InvoiceQr';
import ServiceDownNotice from '../components/ServiceDownNotice';
import { NO_WARRANTY_REASON_PRESETS, NO_WARRANTY_VALUE, WARRANTY_PRESETS, getWarrantyReason, parseWarrantyMonths, setWarrantyReasonMarker } from '../utils/warranty';

// قطع الغيار: الخانة تختفي من فاتورة العميل لو القيمة فاضية أو صفر أو "لا توجد"
const normalizePartsUsed = (value: unknown): string => {
  const text = String(value ?? '').trim();
  if (!text) return '';
  if (/^[0٠]+$/.test(text)) return '';
  if (text === 'لا توجد' || text === 'لايوجد') return '';
  return text;
};

function InvoicePageNew() {
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isManagerEditing, setIsManagerEditing] = useState(false);
  const [managerSaving, setManagerSaving] = useState(false);
  const [managerForm, setManagerForm] = useState({
    customer_name: '', phone: '', address: '', device_type: '', brand: '', problem_description: '',
    warranty_period: '', status: 'completed', technician: '', admin_notes: '', parts_used: '',
    total_amount: '', parts_cost: '', transport_cost: '', net_amount: '', technician_share: '', company_share: '',
    is_paid: false, invoice_date: '', invoice_approved: false,
  });
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [managerWarrantyReason, setManagerWarrantyReason] = useState('');

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) setCurrentUser(JSON.parse(storedUser));
    } catch (err) {
      console.error('تعذر قراءة جلسة المستخدم:', err);
    }
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("id");
    const publicToken = params.get("token");
    if (!orderId && !publicToken) {
      setError("رقم الأوردر غير موجود");
      setLoading(false);
      return;
    }

    const fetchInvoice = async () => {
      try {
        let row: any = null;
        if (publicToken) {
          // Public customer link: the token is the capability; the trimmed RPC
          // is the only public read path after the security flip.
          const { data, error: rpcErr } = await supabase.rpc('get_public_order', { p_token: publicToken });
          if (rpcErr) throw rpcErr;
          row = data;
        } else {
          // Staff link (?id=): authenticated staff read via the shared client
          // (session attached; RLS decides).
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) {
            // رابط قديم بصيغة ?id= يفتحه عميل بدون دخول موظفين: نعرض رسالة واضحة بدل خطأ قاعدة البيانات.
            setError("هذا الرابط قديم ولا يفتح بشكل مباشر. تواصل معنا بالاتصال أو واتساب وسنرسل لك رابط الضمان والفاتورة الجديد فورًا.");
            return;
          }
          const { data, error: selErr } = await supabase.from('orders').select('*').eq('id', orderId).limit(1);
          if (selErr) throw selErr;
          row = data?.[0] ?? null;
          // الموظف فتح بـ ?id=: نبدّل عنوان الصفحة لرابط العميل الآمن (?token=) حتى لو انتسخ من شريط العنوان يفتح عند العميل.
          if (row?.public_token) {
            try { window.history.replaceState(null, '', `${window.location.pathname}?token=${encodeURIComponent(String(row.public_token))}`); } catch { /* غير حرج */ }
          }
        }
        const data = row ? [row] : [];
        if (data && data.length > 0) {
          setInvoice(data[0]);
          setManagerForm({
            customer_name: data[0].customer_name || '', phone: data[0].phone || '', address: data[0].address || '',
            device_type: data[0].device_type || data[0].device || '', brand: data[0].brand || '',
            problem_description: data[0].problem_description || data[0].problem || '',
            warranty_period: data[0].warranty_period || '6 أشهر', status: data[0].status || 'completed',
            technician: data[0].technician || '', admin_notes: data[0].admin_notes || '', parts_used: data[0].parts_used || '',
            total_amount: data[0].total_amount ?? '', parts_cost: data[0].parts_cost ?? '', transport_cost: data[0].transport_cost ?? '',
            net_amount: data[0].net_amount ?? '', technician_share: data[0].technician_share ?? '', company_share: data[0].company_share ?? '',
            is_paid: Boolean(data[0].is_paid), invoice_date: data[0].invoice_date || String(data[0].created_at || '').slice(0, 10),
            invoice_approved: Boolean(data[0].invoice_approved)
          });
          setManagerWarrantyReason(getWarrantyReason(data[0].admin_notes));
        } else {
          setError("الفاتورة غير موجودة");
        }
      } catch (err) {
        console.error(err);
        setError("service_down");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, []);

  const formatPhoneForWhatsApp = (phone: string) => {
    if (!phone) return '';
    let cleaned = phone.toString().replace(/[^\d]/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (cleaned.length === 10) cleaned = '20' + cleaned;
    return cleaned;
  };

  // Internal tags written by the staff app ([مصدر التسجيل: ...], [بيانات المتابعة: {...}], [سجل بواسطة: ...]) must never reach the customer.
  const customerNote = String(invoice?.admin_notes || '')
    .replace(/\[\s*بيانات المتابعة[\s\S]*$/g, '')
    .replace(/\[[^\]]*(?:مصدر التسجيل|سجل بواسطة|مسجل بواسطة|بيانات المتابعة|سبب بدون ضمان)[^\]]*\]/g, '')
    .replace(/\{[^{}]*(?:nextAction|followUpDate|blocker|owner)[^{}]*\}/g, '')
    .trim();

  const canManagerEdit = ['admin', 'manager'].includes(String(currentUser?.role || '').toLowerCase());

  const saveManagerChanges = async () => {
    if (!invoice || !canManagerEdit) return;
    if (['completed', 'inspected'].includes(String(managerForm.status)) && !managerForm.technician.trim() && !['completed', 'inspected'].includes(String(invoice?.status || ''))) {
      alert('⚠️ اكتب اسم الفني في خانة الفني أولاً قبل إغلاق الأوردر. لم يتم الحفظ.');
      return;
    }
    setManagerSaving(true);
    try {
      const numericOrNull = (value: string | number) => value === '' ? null : Math.max(0, Number(value) || 0);
      const updatedFields = {
        customer_name: managerForm.customer_name.trim(), phone: managerForm.phone.trim(), address: managerForm.address.trim(),
        device_type: managerForm.device_type.trim(), brand: managerForm.brand.trim(), problem_description: managerForm.problem_description.trim(),
        warranty_period: managerForm.warranty_period.trim() || 'بدون ضمان', status: managerForm.status,
        technician: managerForm.technician.trim(), admin_notes: setWarrantyReasonMarker(managerForm.admin_notes.trim(), managerForm.warranty_period.includes('بدون') ? managerWarrantyReason : ''), parts_used: managerForm.parts_used.trim(),
        total_amount: numericOrNull(managerForm.total_amount), parts_cost: numericOrNull(managerForm.parts_cost),
        transport_cost: numericOrNull(managerForm.transport_cost), net_amount: numericOrNull(managerForm.net_amount),
        technician_share: numericOrNull(managerForm.technician_share), company_share: numericOrNull(managerForm.company_share),
        is_paid: Boolean(managerForm.is_paid), invoice_date: managerForm.invoice_date || new Date().toISOString().slice(0, 10),
        invoice_approved: Boolean(managerForm.invoice_approved),
        receipt_updated_by: currentUser?.name || currentUser?.username || 'المدير',
        receipt_updated_at: new Date().toISOString()
      };
      // Manager-only edit (gated by canManagerEdit): must carry the staff
      // session post-flip; public reads use the token RPC above.
      // Token links (public RPC) do not return the numeric id, so match on the token instead.
      const urlToken = new URLSearchParams(window.location.search).get('token') || '';
      const rowFilter = invoice.id ? `id=eq.${encodeURIComponent(String(invoice.id))}` : (urlToken ? `public_token=eq.${encodeURIComponent(urlToken)}` : '');
      if (!rowFilter) throw new Error('missing order identifier');
      const response = await fetch(`${supabaseUrl}/rest/v1/orders?${rowFilter}`, {
        method: 'PATCH',
        headers: {
          ...(await authedHeaders()),
          Prefer: 'return=representation'
        },
        body: JSON.stringify(updatedFields)
      });
      if (!response.ok) throw new Error(await response.text());
      const savedRows = await response.json().catch(() => null);
      if (Array.isArray(savedRows) && savedRows.length === 0) throw new Error('no row updated');
      setInvoice({ ...invoice, ...updatedFields });
      setIsManagerEditing(false);
      alert('✅ تم حفظ تعديلات المدير على الضمان والتتبع');
    } catch (err) {
      console.error('فشل حفظ تعديلات المدير:', err);
      alert('❌ تعذر حفظ تعديلات المدير');
    } finally {
      setManagerSaving(false);
    }
  };

  const calculateWarrantyEndDate = (warrantyPeriod: string) => {
    const orderDate = new Date(invoice?.created_at || new Date());
    const months = parseWarrantyMonths(warrantyPeriod) || 6;
    
    const endDate = new Date(orderDate);
    endDate.setMonth(endDate.getMonth() + months);
    return endDate;
  };

  const getWarrantyRemaining = () => {
    const warrantyPeriod = invoice?.warranty_period || '';
    if (warrantyPeriod.includes('بدون') || warrantyPeriod.includes('0')) {
      return { status: 'expired', text: "بدون ضمان", days: 0, months: 0, remainingDays: 0 };
    }

    const endDate = calculateWarrantyEndDate(warrantyPeriod);
    const today = new Date();
    const end = new Date(endDate);
    
    if (today > end) return { status: 'expired', text: "انتهى الضمان", days: 0, months: 0, remainingDays: 0 };

    const diffTime = Math.abs(end.getTime() - today.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let months = (end.getFullYear() - today.getFullYear()) * 12;
    months += end.getMonth() - today.getMonth();
    let days = end.getDate() - today.getDate();

    if (days < 0) {
        months--;
        const lastDayOfPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
        days = lastDayOfPrevMonth + days;
    }

    let text = "";
    if (months === 0 && days === 0) text = "ينتهي اليوم";
    else if (months === 0) text = `${days} يوم`;
    else if (days === 0) text = `${months} شهر`;
    else text = `${months} شهر و ${days} يوم`;

    return { 
      status: diffDays <= 7 ? 'expiring' : 'active', 
      text, 
      days: diffDays,
      months: Math.max(0, months),
      remainingDays: Math.max(0, days)
    };
  };

  const requestWarrantySupport = () => {
    const message = `🚨 *طلب دعم فني - عميل تحت الضمان* 🚨\n━━━━━━━━━━━━━━━━━━━━━━\n🔢 *رقم الطلب:* ${invoice.order_number}\n👤 *العميل:* ${invoice.customer_name}\n🔧 *الجهاز:* ${invoice.device_type} - ${invoice.brand}\n📅 *تاريخ الفاتورة:* ${new Date(invoice.created_at).toLocaleDateString('ar-EG')}\n🛡️ *حالة الضمان:* ${getWarrantyRemaining().text}\n\n📝 *الاستفسار:* أواجه مشكلة في الجهاز وأحتاج للمساعدة.\n━━━━━━━━━━━━━━━━━━━━━━`;
    openWhatsAppDirectly('201558625259', message);
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;
    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 10;

      pdf.setFillColor(230, 100, 50);
      pdf.rect(0, 0, pageWidth, 35, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text("🔧 Maintenance Guide", pageWidth / 2, 12, { align: "center" });
      pdf.setFontSize(12);
      pdf.text("فاتورة صيانة وضمان الأجهزة المنزلية", pageWidth / 2, 22, { align: "center" });
      pdf.setFontSize(10);
      pdf.text("خدمة صيانة 24 ساعة بالمنزل | 01278885772", pageWidth / 2, 30, { align: "center" });
      yPosition = 40;

      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("📄 فاتورة الصيانة والضمان", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text(`رقم الفاتورة: ${invoice?.order_number || invoice?.id}`, 15, yPosition);
      pdf.text(`التاريخ: ${new Date(invoice?.created_at || new Date()).toLocaleDateString('ar-EG')}`, pageWidth - 15, yPosition, { align: "right" });
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("👤 بيانات العميل", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text(`الاسم: ${invoice?.customer_name || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`الهاتف: ${invoice?.phone || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`العنوان: ${invoice?.address || '-'}`, 20, yPosition);
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("🔧 تفاصيل الخدمة", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text(`الجهاز: ${invoice?.device_type || invoice?.device || '-'} - ${invoice?.brand || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`المشكلة: ${invoice?.problem_description || invoice?.problem || '-'}`, 20, yPosition);
      yPosition += 5;
      const partsUsedText = normalizePartsUsed(invoice?.parts_used);
      if (partsUsedText) {
        pdf.text(`قطع الغيار: ${partsUsedText}`, 20, yPosition);
        yPosition += 5;
      }
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("💰 المبلغ والضمان", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text(`المبلغ الإجمالي: ${invoice?.total_amount || 0} ج.م`, 20, yPosition);
      yPosition += 5;
      pdf.text(`فترة الضمان: 🛡️ ${invoice?.warranty_period || '6 أشهر'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`تاريخ انتهاء الضمان: ${calculateWarrantyEndDate(invoice?.warranty_period).toLocaleDateString('ar-EG')}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`المتبقي من الضمان: ${getWarrantyRemaining().text}`, 20, yPosition);
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("📋 شروط الضمان", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      const warrantyTerms = [
        "الضمان يغطي جميع الأعطال المفاجئة والعيوب الصناعية",
        "الضمان لا يغطي الأعطال الناتجة عن الاستخدام الخاطئ",
        "خدمة الصيانة متاحة 24 ساعة طوال أيام الأسبوع",
        "يرجى الاتصال بنا فوراً عند ظهور أي مشكلة"
      ];
      warrantyTerms.forEach(term => {
        pdf.text(`• ${term}`, 20, yPosition);
        yPosition += 5;
      });
      yPosition += 5;

      pdf.setFont("helvetica", "bold");
      pdf.text("✨ شكراً لثقتك بنا ✨", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text("للاستفسار والدعم الفني: 01278885772", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 5;
      pdf.text("خدمة صيانة 24 ساعة بالمنزل - Maintenance Guide", pageWidth / 2, yPosition, { align: "center" });

      pdf.save(`فاتورة_${invoice?.order_number || "order"}.pdf`);
    } catch (err) {
      alert("❌ حدث خطأ في تحميل PDF");
    }
  };

  // ✅ تعديل دالة إرسال الواتساب: إرسال رابط فقط قابل للنسخ
  const sendViaWhatsApp = () => {
    if (!invoice.phone) {
      alert("❌ رقم الهاتف غير موجود");
      return;
    }

    const receiptUrl = window.location.href;
    const message = `📄 *فاتورة الصيانة والضمان الرقمية* 📄\n━━━━━━━━━━━━━━━━━━━━━━\n🔗 *رابط الفاتورة والضمان الخاص بك:* \n${receiptUrl}\n\n💡 *يرجى الاحتفاظ بهذا الرابط لضمان حقوقك.* \n━━━━━━━━━━━━━━━━━━━━━━\n✨ *HomeCare Maintenance - نحن دائماً في خدمتك* ✨`;

    const phone = formatPhoneForWhatsApp(invoice.phone);
    openWhatsAppDirectly(phone, message);
  };

  // نسخ نص الفاتورة (كما هو)
  const copyToClipboard = async () => {
    if (!invoiceRef.current) return;
    try {
      const text = invoiceRef.current.innerText;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert("فشل نسخ الفاتورة");
    }
  };

  // نسخ رابط الصفحة
  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  // رابط الفاتورة العام (بالتوكن فقط) — نفس الرابط الذي ينسخه زر «نسخ الرابط».
  const publicToken = new URLSearchParams(window.location.search).get('token') || '';
  const publicInvoiceUrl = publicToken ? window.location.href : '';

  if (loading) return <div className="p-8 text-center">جاري تحميل الفاتورة...</div>;
  if (error === "service_down") return <ServiceDownNotice />;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!invoice) return <div className="p-8 text-center">لا توجد بيانات</div>;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#efe6d6] p-4 pb-28 md:p-8" dir="rtl">
      <style>{`@media print { div:has(> a[aria-label="حجز فني صيانة"]) { display: none !important; } body { background: #fffaf1 !important; } }`}</style>
      <div className="mx-auto w-full min-w-0 max-w-xl">
        {(() => {
          const isInspection = invoice.status === 'inspected';
          const partsUsed = normalizePartsUsed(invoice.parts_used);
          const warranty = getWarrantyRemaining();
          const noWarranty = warranty.text === 'بدون ضمان';
          const hasWarranty = !isInspection && !noWarranty;
          const startDate = new Date(invoice?.created_at || new Date());
          const endDate = calculateWarrantyEndDate(invoice?.warranty_period);
          const totalMs = Math.max(1, endDate.getTime() - startDate.getTime());
          const remainingPct = warranty.status === 'expired' ? 0 : Math.min(100, Math.max(0, Math.round(((endDate.getTime() - Date.now()) / totalMs) * 100)));
          const fmt = (d: Date) => d.toLocaleDateString('ar-EG');
          const field = (label: string, value: any, full = false, ltr = false) => (
            <div className={`min-w-0 rounded-xl border border-[#eadfc9] bg-white px-3 py-2 ${full ? 'sm:col-span-2' : ''}`}>
              <span className="block text-[11px] text-[#6b5a43]">{label}</span>
              <p className="mt-0.5 text-sm font-extrabold leading-6 text-[#1c1610]" dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: 'right', whiteSpace: 'nowrap', overflowX: 'auto' } : { overflowWrap: 'break-word', wordBreak: 'normal' }}>{value}</p>
            </div>
          );
          return (
        <div ref={invoiceRef} className="overflow-hidden rounded-[22px] border border-[#e6d7bd] bg-[#fffaf1] shadow-2xl" style={{ fontFamily: 'Tahoma, Arial, sans-serif' }}>
          <div className="border-b-[5px] border-[#f07a1a] bg-[#17130e] px-6 pb-4 pt-5 text-center text-[#faf5ec]">
            <h1 className="text-2xl font-black">Maintenance <span className="text-[#f59a3c]">Guide</span></h1>
            <p className="mt-1 text-xs text-[#d9c9ae]">صيانة الأجهزة المنزلية بالمنزل · الإسكندرية</p>
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-[#e9dcc3]" dir="ltr"><span>01278885772</span><span>01558625259</span></div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-[#ead9b8] bg-[#fbefd9] px-5 py-4">
            <h2 className="min-w-0 text-base font-black text-[#1c1610] sm:text-lg">{isInspection ? 'فاتورة كشف / زيارة' : 'فاتورة وشهادة ضمان الإصلاح'}</h2>
            <div className="max-w-full text-right text-xs text-[#5c4a33]" dir="ltr" style={{ textAlign: 'right' }}>
              رقم الفاتورة
              <b dir="ltr" className="block text-sm text-[#b8500a]" style={{ overflowWrap: "anywhere", textAlign: "right" }}>{invoice.order_number || invoice.id}</b>
              {fmt(startDate)}
            </div>
          </div>

          <div className="grid gap-4 px-5 py-5">
            <div>
              <h3 className="mb-1.5 text-xs font-black text-[#b8500a]">العميل</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {field('الاسم', invoice.customer_name)}
                {field('الهاتف', invoice.phone, false, true)}
                {field('العنوان', invoice.address || 'غير محدد', true)}
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-black text-[#b8500a]">الخدمة</h3>
              {isInspection && (
                <div className="mb-2 rounded-xl border border-[#f0c48a] bg-[#fbefd9] px-3 py-2 text-sm font-bold text-[#7a3b0a]">
                  كشف / زيارة فقط: تم تشخيص العطل، والعميل رفض الإصلاح ودفع قيمة الزيارة.
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {field('الجهاز', invoice.device_type || invoice.device)}
                {field('الماركة', invoice.brand)}
                {field(isInspection ? 'المشكلة' : 'العطل الذي تم إصلاحه', invoice.problem_description || invoice.problem || '-', true)}
                {partsUsed && field('قطع الغيار', partsUsed)}
                {field('الفني', invoice.technician || '-')}
              </div>
            </div>

            <div className={hasWarranty ? 'grid grid-cols-1 gap-2 min-[380px]:grid-cols-2' : ''}>
              <div className="min-w-0 rounded-2xl bg-[#17130e] px-3 py-3 text-center text-[#faf5ec]">
                <span className="text-[11px] text-[#d9c9ae]">{isInspection ? 'قيمة الزيارة' : 'الإجمالي'}</span>
                <p className="text-3xl font-black text-[#f59a3c]">{invoice.total_amount || 0} <small className="text-sm">ج.م</small></p>
              </div>
              {hasWarranty && (
                <div className="min-w-0 rounded-2xl border-2 border-[#f07a1a] bg-white px-3 py-3 text-center">
                  <span className="text-[11px] text-[#6b5a43]">مدة ضمان الإصلاح</span>
                  <p className="text-xl font-black text-[#1c1610]">{invoice.warranty_period || '6 أشهر'}</p>
                  <em className="mt-0.5 block text-xs not-italic text-[#5c4a33]">{warranty.status === 'expired' ? 'انتهى الضمان في' : 'تنتهي'} {fmt(endDate)}</em>
                </div>
              )}
            </div>

            {!isInspection && noWarranty && (
              <div className="rounded-xl border border-[#eadfc9] bg-white px-3 py-2 text-center text-sm font-bold text-[#5c4a33]">هذه الفاتورة بدون ضمان.</div>
            )}

            {hasWarranty && (
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f1e3c8]"><div className="h-full rounded-full bg-[#f07a1a]" style={{ width: `${remainingPct}%` }} /></div>
                <div className="mt-1.5 flex justify-between text-xs text-[#5c4a33]">
                  <span>{warranty.status === 'expired' ? 'انتهى الضمان' : <>متبقي <b className="text-[#1c1610]">{warranty.text}</b></>}</span>
                  <span>بدأ الضمان <b className="text-[#1c1610]">{fmt(startDate)}</b></span>
                </div>
                {invoice?.rating > 0 && <p className="mt-1 text-xs text-[#5c4a33]">تقييمك للخدمة: <b className="text-[#b8500a]">{invoice.rating}/5</b></p>}
              </div>
            )}

            {customerNote && (
              <div className="min-w-0 rounded-xl border border-[#eadfc9] bg-white px-4 py-3">
                <h3 className="mb-1 text-xs font-black text-[#b8500a]">ملاحظة أو حالة الطلب</h3>
                <p className="whitespace-pre-wrap text-sm leading-7 text-[#2b2218]" style={{ overflowWrap: 'anywhere' }}>{customerNote}</p>
              </div>
            )}

            {hasWarranty ? (
              <div className="rounded-2xl bg-[#fbefd9] px-4 py-3">
                <h3 className="mb-1 text-xs font-black text-[#b8500a]">ما يغطيه الضمان</h3>
                <ul className="mr-4 list-disc text-[12.5px] leading-[1.9] text-[#2b2218]">
                  <li>الضمان على العطل الذي تم إصلاحه والقطع المذكورة في هذه الفاتورة فقط.</li>
                  <li>لا يشمل الضمان الأعطال الجديدة أو الناتجة عن سوء الاستخدام أو الكهرباء أو أي تدخل من غيرنا.</li>
                  <li>عند ظهور نفس العطل تواصل معنا واذكر رقم الفاتورة.</li>
                </ul>
              </div>
            ) : isInspection ? (
              <div className="rounded-2xl bg-[#fbefd9] px-4 py-3 text-[12.5px] leading-[1.9] text-[#2b2218]">هذه الفاتورة لكشف / زيارة فقط ولا يوجد عليها ضمان إصلاح.</div>
            ) : null}

            {hasWarranty && warranty.status !== 'expired' && (
              <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2 print:hidden">
                <button onClick={requestWarrantySupport} className="flex items-center justify-center gap-2 rounded-xl bg-[#f07a1a] px-3 py-3 text-sm font-black text-[#1c1610] transition active:scale-95">
                  <MessageCircle className="h-5 w-5" /> طلب صيانة تحت الضمان
                </button>
                <a href={`${window.location.origin}/feedback?order=${encodeURIComponent(invoice.order_number)}`} className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#17130e] bg-white px-3 py-3 text-sm font-black text-[#17130e] transition active:scale-95">
                  <Star className="h-4 w-4" /> {invoice?.rating > 0 ? 'تحديث التقييم' : 'قيّم الخدمة'}
                </a>
              </div>
            )}
          </div>

          {publicInvoiceUrl && (
            <div className="px-5 pb-2">
              <InvoiceQr value={publicInvoiceUrl} />
            </div>
          )}

          <div className="mx-5 border-t border-dashed border-[#d9c6a2] px-2 pb-5 pt-3 text-center text-[11.5px] text-[#5c4a33]">
            <b className="text-[13px] text-[#1c1610]">شكرًا لثقتك بنا</b><br />للدعم: 01278885772 · Maintenance Guide
          </div>
        </div>
          );
        })()}
        
        {canManagerEdit && (
          <div className="mt-8 rounded-3xl border-2 border-orange-200 bg-white p-5 shadow-xl print:hidden" dir="rtl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-black text-slate-900"><Edit2 className="text-orange-600" size={20} /> تعديل المدير</h3>
                <p className="mt-1 text-xs font-bold text-slate-500">تعديل الضمان وبيانات التتبع في أي وقت. هذه اللوحة لا تظهر للعميل.</p>
              </div>
              <button type="button" onClick={() => setIsManagerEditing((value) => !value)} className="rounded-xl bg-orange-100 px-4 py-2 text-sm font-black text-orange-700 hover:bg-orange-200">{isManagerEditing ? 'إغلاق' : 'فتح التعديل'}</button>
            </div>
            {isManagerEditing && (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="md:col-span-3 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800">تعديل الفاتورة لا يغيّر تاريخ إنشاء الأوردر أو حالته الأرشيفية.</div>
                <label className="text-sm font-bold text-slate-700">اسم العميل
                  <input value={managerForm.customer_name} onChange={(e) => setManagerForm({ ...managerForm, customer_name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">الهاتف
                  <input value={managerForm.phone} onChange={(e) => setManagerForm({ ...managerForm, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">العنوان
                  <input value={managerForm.address} onChange={(e) => setManagerForm({ ...managerForm, address: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">نوع الجهاز
                  <input value={managerForm.device_type} onChange={(e) => setManagerForm({ ...managerForm, device_type: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">الماركة
                  <input value={managerForm.brand} onChange={(e) => setManagerForm({ ...managerForm, brand: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">تاريخ الفاتورة
                  <input type="date" value={managerForm.invoice_date} onChange={(e) => setManagerForm({ ...managerForm, invoice_date: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">المبلغ الإجمالي
                  <input type="number" min="0" step="0.01" value={managerForm.total_amount} onChange={(e) => setManagerForm({ ...managerForm, total_amount: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">تكلفة قطع الغيار
                  <input type="number" min="0" step="0.01" value={managerForm.parts_cost} onChange={(e) => setManagerForm({ ...managerForm, parts_cost: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">المواصلات
                  <input type="number" min="0" step="0.01" value={managerForm.transport_cost} onChange={(e) => setManagerForm({ ...managerForm, transport_cost: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">صافي المبلغ
                  <input type="number" min="0" step="0.01" value={managerForm.net_amount} onChange={(e) => setManagerForm({ ...managerForm, net_amount: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">نصيب الفني
                  <input type="number" min="0" step="0.01" value={managerForm.technician_share} onChange={(e) => setManagerForm({ ...managerForm, technician_share: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700">نصيب الشركة
                  <input type="number" min="0" step="0.01" value={managerForm.company_share} onChange={(e) => setManagerForm({ ...managerForm, company_share: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <div className="text-sm font-bold text-slate-700">مدة الضمان
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {WARRANTY_PRESETS.map(preset => (
                      <button key={preset.value} type="button" onClick={() => setManagerForm({ ...managerForm, warranty_period: preset.value })} className={`rounded-full border px-3 py-1 text-xs font-black transition ${managerForm.warranty_period === preset.value ? 'border-orange-500 bg-orange-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-orange-400'}`}>{preset.label}</button>
                    ))}
                    <button type="button" onClick={() => setManagerForm({ ...managerForm, warranty_period: NO_WARRANTY_VALUE })} className={`rounded-full border px-3 py-1 text-xs font-black transition ${managerForm.warranty_period === NO_WARRANTY_VALUE ? 'border-rose-500 bg-rose-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-rose-400'}`}>بدون ضمان</button>
                  </div>
                  <input value={managerForm.warranty_period} onChange={(e) => setManagerForm({ ...managerForm, warranty_period: e.target.value })} placeholder="أو اكتب المدة، مثال: 18 شهر" className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                  {managerForm.warranty_period.includes('بدون') && (
                    <div className="mt-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                      <p className="text-xs font-black text-rose-700">سبب بدون ضمان (بيظهر في التقارير)</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {NO_WARRANTY_REASON_PRESETS.map(reason => (
                          <button key={reason} type="button" onClick={() => setManagerWarrantyReason(reason)} className={`rounded-full border px-2.5 py-1 text-[11px] font-black transition ${managerWarrantyReason === reason ? 'border-rose-500 bg-rose-600 text-white' : 'border-rose-200 bg-white text-rose-700 hover:border-rose-400'}`}>{reason}</button>
                        ))}
                      </div>
                      <input value={managerWarrantyReason} onChange={(e) => setManagerWarrantyReason(e.target.value)} placeholder="أو اكتب سبب قصير" className="mt-2 w-full rounded-xl border border-rose-200 p-2.5 text-xs font-bold outline-none focus:border-rose-400" />
                    </div>
                  )}
                </div>
                <label className="text-sm font-bold text-slate-700">حالة التتبع
                  <select value={managerForm.status} onChange={(e) => setManagerForm({ ...managerForm, status: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500">
                    <option value="pending">قيد الانتظار</option>
                    <option value="in-progress">جاري العمل</option>
                    <option value="inspected">تم الكشف</option>
                    <option value="completed">مكتمل</option>
                    <option value="returned">مرتجع</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </label>
                <label className="text-sm font-bold text-slate-700">الفني الظاهر للعميل
                  <input value={managerForm.technician} onChange={(e) => setManagerForm({ ...managerForm, technician: e.target.value })} placeholder="اسم الفني" className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700 md:col-span-3">قطع الغيار المستخدمة
                  <textarea value={managerForm.parts_used} onChange={(e) => setManagerForm({ ...managerForm, parts_used: e.target.value })} placeholder="مثال: طلمبة، سير، حساس..." rows={2} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="text-sm font-bold text-slate-700 md:col-span-3">وصف المشكلة
                  <textarea value={managerForm.problem_description} onChange={(e) => setManagerForm({ ...managerForm, problem_description: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700"><input type="checkbox" checked={managerForm.is_paid} onChange={(e) => setManagerForm({ ...managerForm, is_paid: e.target.checked })} className="h-5 w-5 accent-orange-600" /> تم التحصيل</label>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 md:col-span-3"><input type="checkbox" checked={managerForm.invoice_approved} onChange={(e) => setManagerForm({ ...managerForm, invoice_approved: e.target.checked })} className="h-4 w-4 accent-orange-600" /> اعتماد الفاتورة بعد التعديل</label>
                <label className="text-sm font-bold text-slate-700 md:col-span-3">ملاحظة أو حالة تُعرض للعميل
                  <textarea value={managerForm.admin_notes} onChange={(e) => setManagerForm({ ...managerForm, admin_notes: e.target.value })} placeholder="مثال: في انتظار قطعة غيار، سيتم التواصل غدًا..." rows={3} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
                <div className="md:col-span-3 flex justify-end">
                  <button type="button" onClick={() => { void saveManagerChanges(); }} disabled={managerSaving} className="flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-black text-white hover:bg-orange-700 disabled:opacity-50"><Save size={17} /> {managerSaving ? 'جاري الحفظ...' : 'حفظ تعديلات المدير'}</button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2 mt-6 print:hidden">
          <button onClick={() => window.print()} className="bg-[#17130e] text-[#faf5ec] px-5 py-3 rounded-xl font-bold flex items-center gap-2 text-sm">
            <Download className="w-5 h-5" /> حفظ PDF / طباعة
          </button>
          <button onClick={sendViaWhatsApp} className="bg-[#f07a1a] text-[#1c1610] px-5 py-3 rounded-xl font-bold flex items-center gap-2 text-sm">
            <Send className="w-5 h-5" /> إرسال واتساب
          </button>
          <button onClick={copyToClipboard} className="bg-white border-2 border-[#17130e] text-[#17130e] px-5 py-3 rounded-xl font-bold flex items-center gap-2 text-sm">
            {copied ? ( <><Check className="w-5 h-5" /> تم النسخ</> ) : ( <><Copy className="w-5 h-5" /> نسخ النص</> )}
          </button>
          <button onClick={copyLinkToClipboard} className="bg-white border-2 border-[#17130e] text-[#17130e] px-5 py-3 rounded-xl font-bold flex items-center gap-2 text-sm">
            {linkCopied ? ( <><Check className="w-5 h-5" /> تم نسخ الرابط</> ) : ( <><Link className="w-5 h-5" /> نسخ الرابط</> )}
          </button>
        </div>
      </div>
    </div>
  );
}

// /invoice?v=<token> يفتح صفحة زيارة عقد للعميل (تأكيد وتقييم). /invoice?c=<token> يفتح فاتورة عقد الصيانة للعميل، وغير ذلك تبقى فاتورة الأوردر كما هي.
export default function InvoiceRouter() {
  const qs = new URLSearchParams(window.location.search);
  const contractToken = qs.get('c');
  const visitToken = qs.get('v');
  if (visitToken) return <ContractVisitPublic token={visitToken} />;
  return contractToken ? <ContractInvoicePublic token={contractToken} /> : <InvoicePageNew />;
}
