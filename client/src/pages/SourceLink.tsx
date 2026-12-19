import { useEffect } from "react";
import { Phone } from "lucide-react";
import { setRobotsMeta } from "@/components/SEO";
import { setFirstTouchSource } from "@/utils/orderSource";
import { findSourceLink, whatsappLink } from "@/utils/sourceLinks";

const CALL_NUMBER = "01278885772";

/**
 * لينكات المصدر القصيرة (/fb /yt /tt /ig): بتفتح واتساب برسالة جاهزة فيها
 * اسم المنصة، وبتسجّل المصدر للفورم لو الزائر كمّل على الموقع.
 */
export default function SourceLink({ platform }: { platform?: string }) {
  const path = platform || (typeof window === "undefined" ? "" : window.location.pathname);
  const entry = findSourceLink(path);
  const waUrl = entry ? whatsappLink(entry.message) : whatsappLink("أهلاً، عايز أحجز صيانة جهاز منزلي في الإسكندرية.");

  useEffect(() => {
    setRobotsMeta("noindex,follow");
    if (!entry) return;
    setFirstTouchSource(entry.source);
    const timer = window.setTimeout(() => {
      window.location.replace(waUrl);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [entry, waUrl]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 px-5 text-center" dir="rtl">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <img src="/images/logo.png" alt="Maintenance Guide" className="mx-auto mb-5 h-14 w-auto" />
        <h1 className="mb-3 text-2xl font-black text-slate-900">
          {entry ? `جايلنا من ${entry.label}` : "صيانة أجهزة منزلية في الإسكندرية"}
        </h1>
        <p className="mb-6 text-lg font-bold leading-relaxed text-slate-600">
          بنفتحلك واتساب برسالة جاهزة، ابعتـها زي ما هي وهنرد عليك ونحدد الميعاد.
        </p>
        <a
          href={waUrl}
          className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 px-6 py-4 text-lg font-black text-white shadow-lg hover:bg-green-700"
        >
          افتح واتساب
        </a>
        <a
          href={`tel:${CALL_NUMBER}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 px-6 py-4 text-lg font-black text-white shadow-lg hover:bg-orange-700"
        >
          <Phone className="h-5 w-5" /> اتصل على {CALL_NUMBER}
        </a>
        <p className="mt-5 text-sm font-bold text-slate-500">
          لو الواتساب مش مفتوح عندك، اضغط «اتصل» وهنرد عليك على طول. استقبال الطلبات ٢٤ ساعة.
        </p>
      </div>
    </div>
  );
}
