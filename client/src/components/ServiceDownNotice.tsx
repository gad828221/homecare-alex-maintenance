import { MessageCircle, Phone, Wrench } from "lucide-react";

const WHATSAPP = "201558625259";
const PHONE = "01278885772";

/**
 * رسالة الصيانة المعتمدة اللي بتظهر للعميل بدل أي خطأ تقني
 * في الصفحات العامة (فاتورة/ضمان/إيصال استلام) لو الداتابيز مش متاحة.
 * الزرارين شغالين دايمًا.
 */
export default function ServiceDownNotice({ body }: { body?: string }) {
  const waHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("أهلاً، محتاج مساعدة بخصوص طلبي.")}`;
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-slate-50 p-6" dir="rtl">
      <div className="w-full max-w-lg rounded-3xl border-2 border-amber-200 bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
          <Wrench className="h-8 w-8 text-amber-700" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">بنعمل صيانة في السيستم</h1>
        <p className="mt-3 text-base font-bold leading-relaxed text-slate-600">
          {body || "فاتورتك وضمانك محفوظين بالكامل ومفيش أي حاجة اتغيرت. الخدمة هترجع تشتغل تاني يوم ٤ يناير إن شاء الله."}
        </p>
        <p className="mt-5 text-sm font-black text-slate-500">لو محتاجنا دلوقتي:</p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          <a
            href={`tel:${PHONE}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-orange-600 px-5 py-3 font-black text-white transition-colors hover:bg-orange-700"
          >
            <Phone className="h-5 w-5" /> اتصل بينا <span dir="ltr">{PHONE}</span>
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-5 py-3 font-black text-white transition-colors hover:bg-green-700"
          >
            <MessageCircle className="h-5 w-5" /> واتساب
          </a>
        </div>
      </div>
    </div>
  );
}
