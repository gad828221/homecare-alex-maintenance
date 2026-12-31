import { useState, useEffect, useRef } from "react";
import { customerSafeNote } from "../lib/customerNote";
import jsPDF from "jspdf";
import { openWhatsAppDirectly } from '../utils/whatsapp';
import { authedHeaders } from '../lib/authedFetch';
import { supabase } from '../lib/supabaseClient';
import ServiceDownNotice from '../components/ServiceDownNotice';
import { createPickupMarker, getPickupTypeLabel, parsePickupReceipt, stripPickupMarker, type PickupReceiptData, type PickupType } from '../utils/pickupReceipt';
import { Download, Printer, Send, Copy, Check, MapPin, Phone, MessageCircle, Clock, ShieldCheck, User, Wrench, AlertCircle, Edit2, Save, X, ClipboardList, Camera, Package } from "lucide-react";

const supabaseUrl = 'https://hjrnfsdvrrwgyppqhwml.supabase.co';
const getCleanTechnicianNotes = (notes: unknown) => stripPickupMarker(String(notes ?? '')).trim();
const getPickupMarker = (notes: unknown) => String(notes ?? '').match(/\[PICKUP_RECEIPT\][\s\S]*?\[\/PICKUP_RECEIPT\]/)?.[0] || '';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhqcm5mc2R2cnJ3Z3lwcHFod21sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyNjMwNjgsImV4cCI6MjA5MDgzOTA2OH0.1l5C5QnWP-BfqM3GRyAXskkj9JvrlD2ucOtnUkgRVKE';

export default function PickupReceiptPage() {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    deposit_amount: 0,
    technician_notes: "",
    admin_notes: "",
    warranty_period: "6 أشهر",
    status: "in-progress",
    technician: "",
    pickupType: 'full_device' as PickupType,
    pickupPartName: ''
  });
  const [saving, setSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  // جلب المستخدم الحالي من localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // جلب بيانات الأوردر من الرابط
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("id");
    const publicToken = params.get("token");
    if (!orderId && !publicToken) {
      setError("رقم الأوردر غير موجود");
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        let row: any = null;
        if (publicToken) {
          // Public customer link: token capability + trimmed RPC only.
          const { data, error: rpcErr } = await supabase.rpc('get_public_order', { p_token: publicToken });
          if (rpcErr) throw rpcErr;
          row = data;
        } else {
          // Staff link (?id=): authenticated staff read via the shared client.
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
          const orderData = data[0];
          setOrder(orderData);
          const existingPickup = parsePickupReceipt(orderData);
          setEditForm({
            deposit_amount: orderData.deposit_amount || 0,
            technician_notes: getCleanTechnicianNotes(orderData.technician_notes || orderData.technician_note),
            admin_notes: orderData.admin_notes || "",
            warranty_period: orderData.warranty_period || "6 أشهر",
            status: orderData.status || "in-progress",
            technician: orderData.technician || "",
            pickupType: existingPickup?.type || 'full_device',
            pickupPartName: existingPickup?.partName || orderData.pickup_part_name || ''
          });
        } else {
          setError("الأوردر غير موجود");
        }
      } catch (err) {
        console.error(err);
        setError("service_down");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, []);

  // التحقق من صلاحية التعديل (مدير أو فني)
  const canEdit = () => {
    if (!currentUser) return false;
    const role = String(currentUser.role || '').toLowerCase();
    return role === 'admin' || role === 'manager' || role === 'tech';
  };
  const canManageOrderMeta = ['admin', 'manager'].includes(String(currentUser?.role || '').toLowerCase());

  // حفظ التعديلات
  const saveChanges = async () => {
    if (!order) return;
    setSaving(true);
    try {
      if (canManageOrderMeta && editForm.pickupType !== 'full_device' && !editForm.pickupPartName.trim()) {
        alert('اكتب اسم أو وصف قطعة الغيار أولًا');
        return;
      }
      const existingPickup = parsePickupReceipt(order);
      const pickupRecord: PickupReceiptData = {
        type: editForm.pickupType,
        partName: editForm.pickupType === 'full_device' ? '' : editForm.pickupPartName.trim(),
        deposit: Number(editForm.deposit_amount) || 0,
        notes: existingPickup?.notes || '',
        photos: existingPickup?.photos || [],
        pickupDate: existingPickup?.pickupDate || String(order.created_at || new Date().toISOString()),
        status: existingPickup?.status || 'active'
      };
      const pickupMarker = createPickupMarker(pickupRecord);
      const cleanTechnicianNotes = getCleanTechnicianNotes(editForm.technician_notes);
      const persistedTechnicianNotes = `${cleanTechnicianNotes}${cleanTechnicianNotes ? '\n' : ''}${pickupMarker}`;
      const updatedFields = {
        deposit_amount: editForm.deposit_amount,
        technician_notes: persistedTechnicianNotes,
        technician_note: persistedTechnicianNotes,
        admin_notes: editForm.admin_notes,
        ...(canManageOrderMeta ? {
          warranty_period: editForm.warranty_period.trim() || 'بدون ضمان',
          status: editForm.status,
          technician: editForm.technician.trim()
        } : {}),
        receipt_updated_by: currentUser?.name || currentUser?.username || 'غير معروف',
        receipt_updated_at: new Date().toISOString()
      };

      // Staff-only edit (gated by canEdit = admin/manager/tech): must carry the
      // staff session post-flip; public reads use the token RPC above.
      const response = await fetch(`${supabaseUrl}/rest/v1/orders?id=eq.${order.id}`, {
        method: 'PATCH',
        headers: { ...(await authedHeaders()) },
        body: JSON.stringify(updatedFields)
      });

      if (response.ok) {
        try {
        } catch (optionalError) {
          console.warn('أعمدة السحب الاختيارية غير متاحة؛ تم حفظ النوع داخل علامة الإيصال.', optionalError);
        }
        setOrder({ ...order, ...updatedFields, technician_notes: persistedTechnicianNotes, technician_note: persistedTechnicianNotes });
        setIsEditing(false);
        alert("✅ تم حفظ التعديلات بنجاح");
      } else {
        alert("❌ فشل حفظ التعديلات");
      }
    } catch (err) {
      console.error(err);
      alert("❌ حدث خطأ أثناء الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const formatPhoneForWhatsApp = (phone: string) => {
    if (!phone) return '';
    let cleaned = phone.toString().replace(/[^\d]/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (cleaned.length === 10) cleaned = '20' + cleaned;
    return cleaned;
  };

  const downloadPDF = async () => {
    if (!receiptRef.current) return;
    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 10;

      pdf.setFillColor(147, 51, 234);
      pdf.rect(0, 0, pageWidth, 35, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.text("🔧 Maintenance Guide", pageWidth / 2, 12, { align: "center" });
      pdf.setFontSize(12);
      pdf.text("إيصال سحب جهاز للصيانة", pageWidth / 2, 22, { align: "center" });
      pdf.setFontSize(10);
      pdf.text("خدمة صيانة 24 ساعة بالمنزل | 01278885772", pageWidth / 2, 30, { align: "center" });
      yPosition = 40;

      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("📄 إيصال سحب جهاز", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text(`رقم الإيصال: ${order?.order_number || order?.id}`, 15, yPosition);
      pdf.text(`التاريخ: ${new Date(order?.created_at || new Date()).toLocaleDateString('ar-EG')}`, pageWidth - 15, yPosition, { align: "right" });
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("👤 بيانات العميل", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text(`الاسم: ${order?.customer_name || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`الهاتف: ${order?.phone || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`العنوان: ${order?.address || '-'}`, 20, yPosition);
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("🔧 بيانات الجهاز المسحوب", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text(`الجهاز: ${order?.device_type || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`الماركة: ${order?.brand || '-'}`, 20, yPosition);
      yPosition += 5;
      pdf.text(`وصف العطل: ${order?.problem_description || '-'}`, 20, yPosition);
      yPosition += 10;

      // إضافة العربون
      pdf.setFont("helvetica", "bold");
      pdf.text(`💰 العربون المدفوع: ${order?.deposit_amount || 0} ج.م`, 15, yPosition);
      yPosition += 10;

      // ملاحظات الفني والمدير
      const technicianNotes = getCleanTechnicianNotes(order?.technician_notes || order?.technician_note);
      if (technicianNotes) {
        pdf.setFont("helvetica", "bold");
        pdf.text("📝 ملاحظات الفني:", 15, yPosition);
        yPosition += 6;
        pdf.setFont("helvetica", "normal");
        pdf.text(technicianNotes, 20, yPosition);
        yPosition += 8;
      }
      if (customerSafeNote(order?.admin_notes)) {
        pdf.setFont("helvetica", "bold");
        pdf.text("📋 ملاحظات الإدارة:", 15, yPosition);
        yPosition += 6;
        pdf.setFont("helvetica", "normal");
        pdf.text(customerSafeNote(order.admin_notes), 20, yPosition);
        yPosition += 8;
      }

      pdf.setFont("helvetica", "bold");
      pdf.text("📝 حالة الجهاز عند الاستلام", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      pdf.text("تم سحب الجهاز لإجراء الفحص الشامل والإصلاح في المركز.", 20, yPosition);
      yPosition += 10;

      pdf.setFont("helvetica", "bold");
      pdf.text("📋 ملاحظات هامة", 15, yPosition);
      yPosition += 7;
      pdf.setFont("helvetica", "normal");
      const terms = [
        "يتم التواصل مع العميل لتحديد التكلفة قبل البدء في الإصلاح",
        "المركز مسؤول عن الجهاز طوال فترة تواجده لديه",
        "يرجى الاحتفاظ بهذا الإيصال لاستلام الجهاز",
        "خدمة الصيانة متاحة 24 ساعة طوال أيام الأسبوع"
      ];
      terms.forEach(term => {
        pdf.text(`• ${term}`, 20, yPosition);
        yPosition += 5;
      });
      yPosition += 10;

      if (order?.receipt_updated_at) {
        pdf.setFontSize(8);
        pdf.setTextColor(100);
        pdf.text(`آخر تحديث: ${new Date(order.receipt_updated_at).toLocaleString('ar-EG')} بواسطة ${order.receipt_updated_by || ''}`, pageWidth / 2, yPosition, { align: "center" });
      }

      pdf.save(`إيصال_سحب_${order?.order_number || "order"}.pdf`);
    } catch (err) {
      alert("❌ حدث خطأ في تحميل PDF");
    }
  };

  // تعديل دالة إرسال الواتساب: إرسال رابط فقط قابل للنسخ
  const sendViaWhatsApp = () => {
    if (!order.phone) {
      alert("❌ رقم الهاتف غير موجود");
      return;
    }

    // بناء رابط الإيصال الحالي
    const receiptUrl = window.location.href;
    
    // رسالة تحتوي فقط على الرابط مع نص بسيط (قابل للنسخ)
    const message = `📋 *إيصال سحب جهاز رقمي* 📋\n━━━━━━━━━━━━━━━━━━━━━━\n👤 *العميل:* ${order.customer_name}\n🔧 *الجهاز:* ${order.device_type} - ${order.brand}\n🔗 *رابط إيصال السحب الخاص بك:* \n${receiptUrl}\n\n💡 *هذا الإيصال يضمن حقك في استلام الجهاز.* \n━━━━━━━━━━━━━━━━━━━━━━\n✨ *HomeCare Maintenance - في خدمتكم دائماً* ✨`;

    const phone = formatPhoneForWhatsApp(order.phone);
    openWhatsAppDirectly(phone, message);
  };

  if (loading) return <div className="p-8 text-center">جاري تحميل الإيصال...</div>;
  if (error === "service_down") return <ServiceDownNotice />;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!order) return <div className="p-8 text-center">لا توجد بيانات</div>;

  const pickup = parsePickupReceipt(order);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-3xl mx-auto">
        {/* Receipt Card */}
        <div ref={receiptRef} className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 mb-8">
          <div className="bg-purple-600 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <h1 className="text-3xl font-black mb-2">🔧 Maintenance Guide</h1>
              <p className="text-purple-100 font-bold">إيصال سحب جهاز للصيانة</p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex justify-between items-start mb-10 border-b border-slate-100 pb-6">
              <div>
                <p className="text-slate-400 text-xs font-bold mb-1">رقم الإيصال</p>
                <p className="text-xl font-black text-slate-900">{order.order_number || order.id}</p>
              </div>
              <div className="text-left">
                <p className="text-slate-400 text-xs font-bold mb-1">التاريخ</p>
                <p className="text-lg font-black text-slate-900">{new Date(order.created_at || new Date()).toLocaleDateString('ar-EG')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-purple-600 font-black border-b border-purple-50 pb-2">
                  <User className="w-5 h-5" /> بيانات العميل
                </h3>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-600">الاسم: <span className="text-slate-900">{order.customer_name}</span></p>
                  <p className="text-sm font-bold text-slate-600">الهاتف: <span className="text-slate-900">{order.phone}</span></p>
                  <p className="text-sm font-bold text-slate-600">العنوان: <span className="text-slate-900">{order.address}</span></p>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-purple-600 font-black border-b border-purple-50 pb-2">
                  <Wrench className="w-5 h-5" /> بيانات الجهاز
                </h3>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-600">الجهاز: <span className="text-slate-900">{order.device_type}</span></p>
                  <p className="text-sm font-bold text-slate-600">الماركة: <span className="text-slate-900">{order.brand}</span></p>
                  <p className="text-sm font-bold text-slate-600">العطل: <span className="text-slate-900">{order.problem_description || 'غير محدد'}</span></p>
                </div>
              </div>
            </div>

            {pickup && (
              <section className="mb-10 rounded-3xl border-2 border-purple-100 bg-gradient-to-br from-purple-50 via-white to-slate-50 p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                  <h3 className="flex items-center gap-2 text-purple-700 font-black text-lg">
                    <ClipboardList className="w-5 h-5" /> تفاصيل السحب والتوثيق
                  </h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${pickup.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                    {pickup.status === 'active' ? 'الجهاز/القطعة خارج موقع العميل' : pickup.status === 'returned' ? 'تمت الإعادة' : 'ملغى'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div className="rounded-2xl bg-white border border-purple-100 p-4">
                    <p className="text-xs text-slate-500 font-bold mb-1">نوع السحب</p>
                    <p className="text-base text-purple-700 font-black flex items-center gap-2"><Package size={17} /> {getPickupTypeLabel(pickup.type)}</p>
                  </div>
                  <div className="rounded-2xl bg-white border border-purple-100 p-4">
                    <p className="text-xs text-slate-500 font-bold mb-1">تاريخ ووقت السحب</p>
                    <p className="text-sm text-slate-900 font-black">{pickup.pickupDate ? new Date(pickup.pickupDate).toLocaleString('ar-EG') : 'غير مسجل'}</p>
                  </div>
                  {pickup.partName && (
                    <div className="rounded-2xl bg-white border border-purple-100 p-4">
                      <p className="text-xs text-slate-500 font-bold mb-1">قطعة الغيار</p>
                      <p className="text-sm text-slate-900 font-black">{pickup.partName}</p>
                    </div>
                  )}
                  <div className="rounded-2xl bg-white border border-purple-100 p-4">
                    <p className="text-xs text-slate-500 font-bold mb-1">العربون أو المبلغ المستلم</p>
                    <p className="text-lg text-emerald-700 font-black">{pickup.deposit} ج.م</p>
                  </div>
                </div>
                {pickup.notes && (
                  <div className="rounded-2xl bg-white border border-slate-100 p-4 mb-5">
                    <p className="text-xs text-slate-500 font-bold mb-1">ملاحظات حالة الجهاز أو القطعة</p>
                    <p className="text-sm text-slate-700 leading-7 whitespace-pre-wrap">{pickup.notes}</p>
                  </div>
                )}
                <div>
                  <p className="flex items-center gap-2 text-sm text-slate-700 font-black mb-3"><Camera size={17} className="text-purple-600" /> صور الحالة قبل السحب ({pickup.photos.length})</p>
                  {pickup.photos.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {pickup.photos.map((photo, index) => (
                        <a key={`${photo}-${index}`} href={photo} target="_blank" rel="noreferrer" className="group aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 block">
                          <img src={photo} alt={`صورة حالة السحب ${index + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">لا توجد صور مرفقة.</p>
                  )}
                </div>
              </section>
            )}

            {/* قسم العربون والملاحظات القابلة للتعديل */}
            <div className="border-t border-b border-purple-100 py-6 mb-10">
              {isEditing && canEdit() ? (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">💰 قيمة العربون (ج.م)</label>
                    <input
                      type="number"
                      value={editForm.deposit_amount}
                      onChange={(e) => setEditForm({ ...editForm, deposit_amount: Number(e.target.value) })}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  {canManageOrderMeta && (
                    <>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">🛡️ مدة الضمان</label>
                        <input value={editForm.warranty_period} onChange={(e) => setEditForm({ ...editForm, warranty_period: e.target.value })} placeholder="مثال: 6 أشهر أو بدون ضمان" className="w-full p-2 border rounded-lg" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">📦 نوع السحب</label>
                        <select value={editForm.pickupType} onChange={(e) => setEditForm({ ...editForm, pickupType: e.target.value as PickupType })} className="w-full p-2 border rounded-lg">
                          <option value="full_device">سحب الجهاز بالكامل</option>
                          <option value="part_repair">سحب قطعة للإصلاح</option>
                          <option value="part_replacement">سحب قطعة للاستبدال</option>
                        </select>
                      </div>
                      {editForm.pickupType !== 'full_device' && (
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">اسم أو وصف القطعة</label>
                          <input value={editForm.pickupPartName} onChange={(e) => setEditForm({ ...editForm, pickupPartName: e.target.value })} placeholder="مثال: كارتة تشغيل" className="w-full p-2 border rounded-lg" />
                        </div>
                      )}
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">📍 حالة التتبع</label>
                        <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full p-2 border rounded-lg">
                          <option value="pending">قيد الانتظار</option>
                          <option value="in-progress">جاري العمل</option>
                          <option value="inspected">تم الكشف</option>
                          <option value="completed">مكتمل</option>
                          <option value="returned">مرتجع</option>
                          <option value="cancelled">ملغي</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">👨‍🔧 الفني الظاهر في التتبع</label>
                        <input value={editForm.technician} onChange={(e) => setEditForm({ ...editForm, technician: e.target.value })} placeholder="اسم الفني" className="w-full p-2 border rounded-lg" />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">📝 ملاحظات الفني</label>
                    <textarea
                      rows={3}
                      value={editForm.technician_notes}
                      onChange={(e) => setEditForm({ ...editForm, technician_notes: e.target.value })}
                      className="w-full p-2 border rounded-lg"
                      placeholder="أضف ملاحظاتك هنا..."
                    />
                  </div>
                  {currentUser?.role === 'admin' && (
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">📋 ملاحظات المدير</label>
                      <textarea
                        rows={3}
                        value={editForm.admin_notes}
                        onChange={(e) => setEditForm({ ...editForm, admin_notes: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                        placeholder="أضف ملاحظات الإدارة..."
                      />
                    </div>
                  )}
                  <div className="flex gap-3 pt-2">
                    <button onClick={saveChanges} disabled={saving} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                      <Save className="w-4 h-4" /> {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                    </button>
                    <button onClick={() => setIsEditing(false)} className="flex items-center gap-2 bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400">
                      <X className="w-4 h-4" /> إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-black text-purple-600">💰 العربون المدفوع</h3>
                    {canEdit() && (
                      <button onClick={() => setIsEditing(true)} className="flex items-center gap-1 text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200">
                        <Edit2 className="w-3 h-3" /> تعديل
                      </button>
                    )}
                  </div>
                  <p className="text-2xl font-black text-green-600 mb-6">{order.deposit_amount || 0} ج.م</p>

                  {getCleanTechnicianNotes(order.technician_notes || order.technician_note) && (
                    <div className="mb-4">
                      <h4 className="font-bold text-slate-700 flex items-center gap-1">📝 ملاحظات الفني</h4>
                      <p className="text-slate-600 bg-slate-50 p-3 rounded-lg mt-1 whitespace-pre-wrap">{getCleanTechnicianNotes(order.technician_notes || order.technician_note)}</p>
                    </div>
                  )}
                  {customerSafeNote(order.admin_notes) && (
                    <div className="mb-4">
                      <h4 className="font-bold text-slate-700 flex items-center gap-1">📋 ملاحظات الإدارة</h4>
                      <p className="text-slate-600 bg-slate-50 p-3 rounded-lg mt-1" style={{ overflowWrap: 'anywhere' }}>{customerSafeNote(order.admin_notes)}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-purple-50 p-6 rounded-2xl mb-10 border border-purple-100">
              <h4 className="flex items-center gap-2 text-purple-700 font-black mb-3">
                <AlertCircle className="w-5 h-5" /> ملاحظات هامة:
              </h4>
              <ul className="space-y-2 text-sm text-purple-800 font-bold">
                <li className="flex items-center gap-2">• سيتم الفحص وإبلاغكم بالتكلفة قبل الإصلاح.</li>
                <li className="flex items-center gap-2">• المركز مسؤول عن الجهاز طوال فترة تواجده لديه.</li>
                <li className="flex items-center gap-2">• يرجى إبراز هذا الإيصال عند الاستلام.</li>
              </ul>
            </div>

            {order.receipt_updated_at && (
              <div className="text-center text-xs text-slate-400 mt-4">
                آخر تحديث: {new Date(order.receipt_updated_at).toLocaleString('ar-EG')} بواسطة {order.receipt_updated_by || ''}
              </div>
            )}

            <div className="text-center pt-6 border-t border-slate-100">
              <p className="text-slate-400 text-xs font-bold mb-2">Maintenance Guide - خدمة صيانة 24 ساعة بالمنزل</p>
              <div className="flex justify-center gap-6 text-slate-900 font-black">
                <span>📞 01278885772</span>
                <span>📲 01558625259</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
          <button onClick={downloadPDF} className="flex flex-col items-center gap-2 bg-white p-4 rounded-2xl shadow-lg border border-slate-200 hover:bg-slate-50 transition-all">
            <Download className="w-6 h-6 text-purple-600" />
            <span className="text-xs font-black">تحميل PDF</span>
          </button>
          <button onClick={() => window.print()} className="flex flex-col items-center gap-2 bg-white p-4 rounded-2xl shadow-lg border border-slate-200 hover:bg-slate-50 transition-all">
            <Printer className="w-6 h-6 text-blue-600" />
            <span className="text-xs font-black">طباعة</span>
          </button>
          <button onClick={sendViaWhatsApp} className="flex flex-col items-center gap-2 bg-white p-4 rounded-2xl shadow-lg border border-slate-200 hover:bg-slate-50 transition-all">
            <MessageCircle className="w-6 h-6 text-green-600" />
            <span className="text-xs font-black">واتساب</span>
          </button>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }} 
            className="flex flex-col items-center gap-2 bg-white p-4 rounded-2xl shadow-lg border border-slate-200 hover:bg-slate-50 transition-all"
          >
            {copied ? <Check className="w-6 h-6 text-green-600" /> : <Copy className="w-6 h-6 text-slate-600" />}
            <span className="text-xs font-black">{copied ? 'تم النسخ' : 'نسخ رابط الإيصال'}</span>
          </button>
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none; }
          body { background: white; padding: 0; }
          .min-h-screen { background: white; }
          .shadow-2xl { shadow: none; }
          .rounded-3xl { border-radius: 0; }
        }
      `}</style>
    </div>
  );
}
