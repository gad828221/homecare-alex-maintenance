import { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import { openWhatsAppDirectly } from '../utils/whatsapp';
import { Download, Printer, Send, Copy, Check, Link, ShieldCheck, MessageCircle, Clock, Star, Edit2, Save, X } from "lucide-react";

const supabaseUrl = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhqcm5mc2R2cnJ3Z3lwcHFod21sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyNjMwNjgsImV4cCI6MjA5MDgzOTA2OH0.1l5C5QnWP-BfqM3GRyAXskkj9JvrlD2ucOtnUkgRVKE';
import { authedHeaders } from '../lib/authedFetch';
import { supabase } from '../lib/supabaseClient';
import ContractInvoicePublic from './ContractInvoicePublic';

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
          const { data, error: selErr } = await supabase.from('orders').select('*').eq('id', orderId).limit(1);
          if (selErr) throw selErr;
          row = data?.[0] ?? null;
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
        } else {
          setError("الفاتورة غير موجودة");
        }
      } catch (err) {
        console.error(err);
        setError("حدث خطأ في الاتصال بقاعدة البيانات");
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

  const canManagerEdit = ['admin', 'manager'].includes(String(currentUser?.role || '').toLowerCase());

  const saveManagerChanges = async () => {
    if (!invoice || !canManagerEdit) return;
    setManagerSaving(true);
    try {
      const numericOrNull = (value: string | number) => value === '' ? null : Math.max(0, Number(value) || 0);
      const updatedFields = {
        customer_name: managerForm.customer_name.trim(), phone: managerForm.phone.trim(), address: managerForm.address.trim(),
        device_type: managerForm.device_type.trim(), brand: managerForm.brand.trim(), problem_description: managerForm.problem_description.trim(),
        warranty_period: managerForm.warranty_period.trim() || 'بدون ضمان', status: managerForm.status,
        technician: managerForm.technician.trim(), admin_notes: managerForm.admin_notes.trim(), parts_used: managerForm.parts_used.trim(),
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
      const response = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${invoice.id}`, {
        method: 'PATCH',
        headers: {
          ...(await authedHeaders())
        },
        body: JSON.stringify(updatedFields)
      });
      if (!response.ok) throw new Error(await response.text());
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
    let months = 6;
    
    if (warrantyPeriod?.includes('سنة')) months = 12;
    else if (warrantyPeriod?.includes('شهر')) {
      const match = warrantyPeriod.match(/(\d+)/);
      if (match) months = parseInt(match[1]);
    }
    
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
      pdf.text(`قطع الغيار: ${invoice?.parts_used || 'لا توجد'}`, 20, yPosition);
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

  if (loading) return <div className="p-8 text-center">جاري تحميل الفاتورة...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!invoice) return <div className="p-8 text-center">لا توجد بيانات</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4 md:p-8" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div ref={invoiceRef} className="bg-white rounded-3xl shadow-2xl overflow-hidden" style={{ fontFamily: 'Tahoma, Arial, sans-serif' }}>
          
          <div className="bg-gradient-to-r from-orange-600 via-red-600 to-orange-700 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full -ml-20 -mb-20"></div>
            <div className="relative z-10">
              <h1 className="text-4xl font-bold mb-2">🔧 Maintenance Guide</h1>
              <p className="text-orange-100 text-lg mb-1">فاتورة صيانة وضمان الأجهزة المنزلية</p>
              <p className="text-orange-100 text-sm mb-4">خدمة صيانة 24 ساعة بالمنزل</p>
              <div className="flex justify-center gap-8 mt-4 text-sm border-t border-orange-400 pt-4">
                <span className="flex items-center gap-1">📞 01278885772</span>
                <span className="flex items-center gap-1">📲 01558625259</span>
                <span className="flex items-center gap-1">📍 الإسكندرية</span>
              </div>
            </div>
          </div>
          
          <div className="text-center py-8 border-b-4 border-orange-200 bg-gradient-to-b from-orange-50 to-white">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">📄 فاتورة الصيانة والضمان</h2>
            <div className="flex justify-center gap-12 text-sm text-gray-700 mt-4">
              <div className="bg-orange-100 px-4 py-2 rounded-lg">
                <span className="text-gray-600">رقم الفاتورة:</span>
                <p className="font-bold text-orange-600 text-lg">{invoice.order_number || invoice.id}</p>
              </div>
                <div className="bg-blue-100 px-4 py-2 rounded-lg">
                <span className="text-gray-600">التاريخ:</span>
                <p className="font-bold text-blue-600">{new Date(invoice?.created_at || new Date()).toLocaleDateString('ar-EG')}</p>
              </div>
            </div>
          </div>
          
          <div className="p-8 space-y-6">
            <div className="border-r-4 border-orange-500 bg-gradient-to-l from-orange-50 to-white p-4 rounded-lg">
              <h3 className="font-bold text-orange-700 mb-3 text-lg">👤 بيانات العميل</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">الاسم</span>
                  <p className="font-bold text-gray-800">{invoice.customer_name}</p>
                </div>
                <div className="bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">الهاتف</span>
                  <p className="font-bold text-gray-800">{invoice.phone}</p>
                </div>
                <div className="col-span-2 bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">العنوان</span>
                  <p className="font-bold text-gray-800">{invoice.address || 'غير محدد'}</p>
                </div>
              </div>
            </div>
            
            <div className="border-r-4 border-green-500 bg-gradient-to-l from-green-50 to-white p-4 rounded-lg">
              <h3 className="font-bold text-green-700 mb-3 text-lg">🔧 تفاصيل الخدمة</h3>
              {invoice.status === 'inspected' && (
                <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">
                  🔍 كشف / زيارة فقط — تم تشخيص العطل، والعميل رفض الإصلاح ودفع قيمة الزيارة.
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">الجهاز</span>
                  <p className="font-bold text-gray-800">{invoice.device_type || invoice.device}</p>
                </div>
                <div className="bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">الماركة</span>
                  <p className="font-bold text-gray-800">{invoice.brand}</p>
                </div>
                <div className="col-span-2 bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">المشكلة</span>
                  <p className="font-bold text-gray-800">{invoice.problem_description || invoice.problem || '-'}</p>
                </div>
                <div className="col-span-2 bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">نوع الخدمة</span>
                  <p className="font-bold text-gray-800">{invoice.status === 'inspected' ? 'كشف / زيارة — بدون إصلاح' : 'صيانة وإصلاح'}</p>
                </div>
                <div className="col-span-2 bg-white p-2 rounded">
                  <span className="text-gray-500 text-xs">قطع الغيار المستخدمة</span>
                  <p className="font-bold text-gray-800">{invoice.status === 'inspected' ? 'لا توجد — كشف فقط' : (invoice.parts_used || 'لا توجد')}</p>
                </div>
              </div>
            </div>
            
            <div className={`border-r-4 ${getWarrantyRemaining().status === 'expired' ? 'border-red-500' : 'border-blue-500'} bg-gradient-to-l from-blue-50 to-white p-4 rounded-lg`}>
              <h3 className="font-bold text-blue-700 mb-3 text-lg">💰 المبلغ والضمان الذكي</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg text-center shadow-sm border border-blue-100">
                  <span className="text-gray-500 text-xs block mb-1">المبلغ الإجمالي</span>
                  <p className="text-3xl font-bold text-green-600">{invoice.total_amount || 0} <span className="text-sm">ج.م</span></p>
                </div>
                <div className="bg-white p-4 rounded-lg text-center shadow-sm border border-blue-100">
                  <span className="text-gray-500 text-xs block mb-1">فترة الضمان</span>
                  <p className="text-2xl font-bold text-blue-600">🛡️ {invoice.warranty_period || '6 أشهر'}</p>
                </div>
              </div>
              
		              {getWarrantyRemaining().text !== "بدون ضمان" && (
		                <div className={`mt-4 p-6 rounded-2xl text-center shadow-inner relative overflow-hidden ${
		                  getWarrantyRemaining().status === 'expired' ? 'bg-red-600 text-white' : 
		                  getWarrantyRemaining().status === 'expiring' ? 'bg-orange-500 text-white' : 'bg-blue-600 text-white'
		                }`}>
		                  {/* عرض التقييم إذا وجد */}
		                  {invoice?.rating > 0 && (
		                    <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 border border-white/30 animate-in fade-in zoom-in duration-500">
		                      <Star size={14} className="text-yellow-300 fill-yellow-300" />
		                      <span className="text-xs font-black">{invoice.rating}/5</span>
		                    </div>
		                  )}
		                  <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
		                    <div className="absolute top-2 left-2 rotate-12"><ShieldCheck className="w-12 h-12" /></div>
		                    <div className="absolute bottom-2 right-2 -rotate-12"><Clock className="w-12 h-12" /></div>
		                  </div>
		                  
		                  <p className="text-sm opacity-90 mb-1">حالة الضمان الرقمي</p>
		                  <p className="text-3xl font-black mb-2">{getWarrantyRemaining().text}</p>
		                  
		                  {getWarrantyRemaining().status !== 'expired' && (
		                    <div className="flex justify-center gap-4 mt-4">
		                      <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm">
		                        <p className="text-2xl font-bold">{getWarrantyRemaining().months || 0}</p>
		                        <p className="text-[10px]">شهر</p>
		                      </div>
		                      <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm">
		                        <p className="text-2xl font-bold">{getWarrantyRemaining().remainingDays || 0}</p>
		                        <p className="text-[10px]">يوم</p>
		                      </div>
		                    </div>
		                  )}
		                  
		                  <p className="mt-4 text-xs opacity-70 italic">
		                    ينتهي في: {calculateWarrantyEndDate(invoice?.warranty_period).toLocaleDateString('ar-EG')}
		                  </p>
		                </div>
		              )}

	              {getWarrantyRemaining().status !== 'expired' && (
	                <div className="space-y-3 mt-4">
                    <button 
                      onClick={requestWarrantySupport}
                      className="w-full bg-green-500 hover:bg-green-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
                    >
                      <MessageCircle className="w-6 h-6" />
                      طلب صيانة تحت الضمان
                    </button>

                    {/* زر التقييم الذكي */}
                    <a 
                      href={`${window.location.origin}/feedback?order=${encodeURIComponent(invoice.order_number)}`}
                      className="w-full bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50 py-4 rounded-xl font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                    >
                      <Star className="w-6 h-6 fill-blue-600" />
                      {invoice?.rating > 0 ? 'تحديث تقييم الخدمة' : 'قيّم الخدمة الآن ⭐'}
                    </a>
                  </div>
	              )}
            </div>
            
            {invoice.admin_notes && (
              <div className="bg-gradient-to-l from-amber-50 to-white p-4 rounded-lg border-r-4 border-amber-500">
                <h3 className="font-bold text-amber-700 mb-2 text-lg">📌 ملاحظة أو حالة الطلب</h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-7">{invoice.admin_notes}</p>
              </div>
            )}

            <div className="bg-gradient-to-l from-purple-50 to-white p-4 rounded-lg border-r-4 border-purple-500">
              <h3 className="font-bold text-purple-700 mb-2 text-lg">📋 شروط الضمان</h3>
              <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li>الضمان يغطي جميع الأعطال المفاجئة والعيوب الصناعية</li>
                <li>الضمان لا يغطي الأعطال الناتجة عن الاستخدام الخاطئ</li>
                <li>خدمة الصيانة متاحة 24 ساعة طوال أيام الأسبوع</li>
                <li>يرجى الاتصال بنا فوراً عند ظهور أي مشكلة</li>
              </ul>
            </div>
            
            <div className="text-center pt-6 text-gray-600 text-sm border-t-2 border-gray-200">
              <p className="font-bold mb-2">✨ شكراً لثقتك بنا ✨</p>
              <p>للاستفسار والدعم الفني: 01278885772</p>
              <p className="text-xs text-gray-500 mt-2">خدمة صيانة 24 ساعة بالمنزل - Maintenance Guide</p>
            </div>
          </div>
        </div>
        
        {canManagerEdit && (
          <div className="mt-8 rounded-3xl border-2 border-orange-200 bg-white p-5 shadow-xl" dir="rtl">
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
                <label className="text-sm font-bold text-slate-700">مدة الضمان
                  <input value={managerForm.warranty_period} onChange={(e) => setManagerForm({ ...managerForm, warranty_period: e.target.value })} placeholder="مثال: 6 أشهر أو بدون ضمان" className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-bold outline-none focus:border-orange-500" />
                </label>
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

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <button onClick={downloadPDF} className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">
            <Download className="w-5 h-5" /> تحميل PDF
          </button>
          <button onClick={() => window.print()} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">
            <Printer className="w-5 h-5" /> طباعة
          </button>
          <button onClick={sendViaWhatsApp} className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">
            <Send className="w-5 h-5" /> إرسال واتساب
          </button>
          <button onClick={copyToClipboard} className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">
            {copied ? ( <><Check className="w-5 h-5" /> تم النسخ</> ) : ( <><Copy className="w-5 h-5" /> نسخ النص</> )}
          </button>
          <button onClick={copyLinkToClipboard} className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all">
            {linkCopied ? ( <><Check className="w-5 h-5" /> تم نسخ الرابط</> ) : ( <><Link className="w-5 h-5" /> نسخ الرابط</> )}
          </button>
        </div>
      </div>
    </div>
  );
}

// /invoice?c=<token> يفتح فاتورة عقد الصيانة للعميل، وغير ذلك تبقى فاتورة الأوردر كما هي.
export default function InvoiceRouter() {
  const contractToken = new URLSearchParams(window.location.search).get('c');
  return contractToken ? <ContractInvoicePublic token={contractToken} /> : <InvoicePageNew />;
}
