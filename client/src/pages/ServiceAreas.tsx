import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { MapPin, Phone, CheckCircle } from "lucide-react";
import { applianceServices } from "./ApplianceService";

const areas = [
  "سموحة", "سيدي جابر", "سيدي بشر", "لوران", "سان ستيفانو", "ميامي",
  "العصافرة", "المندرة", "المنتزه (المنتزة)", "العجمي", "محرم بك", "محطة الرمل",
  "كليوباترا", "كامب شيزار", "رشدي", "فلمنج", "الإبراهيمية", "المنشية", "المعمورة البلد",
];

export default function ServiceAreas() {
  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO
        title="مناطق خدمة الصيانة في الإسكندرية | فني أجهزة منزلية قريب منك"
        description="نقدم صيانة أجهزة منزلية في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو وميامي والعجمي ومناطق الإسكندرية. احجز فني ثلاجات أو غسالات أو تكييفات في المنزل."
        keywords="صيانة سموحة, صيانة سيدي بشر, صيانة سيدي جابر, صيانة لوران, صيانة سان ستيفانو, صيانة ميامي, صيانة العجمي, فني صيانة قريب مني"
      />
      <Header />
      <main>
        <section className="bg-slate-900 py-20 lg:py-28"><div className="container mx-auto px-4 text-right"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 font-black text-orange-200"><MapPin className="h-5 w-5" /> تغطية واسعة داخل الإسكندرية</div><h1 className="mb-7 max-w-4xl text-4xl font-black leading-tight text-white md:text-6xl">فني صيانة قريب منك<br /><span className="text-orange-500">في مناطق الإسكندرية</span></h1><p className="max-w-3xl text-lg font-bold leading-relaxed text-slate-300 md:text-2xl">خدمة منزلية في كل مناطق الإسكندرية والساحل الشمالي. ننسق زيارة الفني إلى منزلك حسب المنطقة ونوع الجهاز والموعد المناسب، مع فحص واضح وتأكيد التفاصيل قبل بدء الخدمة.</p><div className="mt-8 flex flex-wrap gap-4"><a href="/#booking-form" className="inline-flex items-center justify-center rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">احجز فني الآن</a><a href="tel:01278885772" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/20 bg-white/10 px-8 py-5 text-lg font-black text-white hover:bg-white/20"><Phone className="h-5 w-5" /> اتصل الآن</a></div></div></section>
        <section className="bg-slate-50 py-20"><div className="container mx-auto px-4"><div className="mx-auto mb-12 max-w-3xl text-center"><h2 className="mb-5 text-4xl font-black text-slate-900">من المناطق اللي بنخدمها</h2><p className="text-lg font-bold leading-relaxed text-slate-600">نغطي كل مناطق الإسكندرية والساحل الشمالي. اتصل بنا لتنسيق زيارة الفني إلى عنوانك.</p></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{areas.map((area) => <div key={area} className="flex items-center gap-2 rounded-2xl bg-white p-4 font-black text-slate-800 shadow-sm"><CheckCircle className="h-5 w-5 shrink-0 text-orange-600" />{area}</div>)}</div></div></section>
        <section className="bg-white py-20"><div className="container mx-auto px-4"><div className="mx-auto max-w-3xl text-center"><h2 className="mb-6 text-4xl font-black text-slate-900">أسئلة شائعة عن مناطق الخدمة</h2><div className="space-y-5 text-right">{[
          { q: "مين بيصلح تلاجات في الإسكندرية؟", a: "Maintenance Guide بتصلح تلاجات بزيارة منزلية في كل مناطق الإسكندرية والساحل الشمالي. الفني بيفحص الثلاجة ويقول سبب العطل والقطعة وتكلفتها قبل أي إصلاح، وبعد الإصلاح بتاخد فاتورة وشهادة ضمان مدتها ٦ شهور أو سنة حسب الحالة. الحجز على 01278885772." },
          { q: "إيه رقم صيانة تلاجات توشيبا في الإسكندرية؟", a: "رقم استقبال طلبات صيانة تلاجات توشيبا في الإسكندرية هو 01278885772، ومتاح ٢٤ ساعة. Maintenance Guide خدمة صيانة مستقلة، مش وكيل رسمي ولا مركز معتمد لتوشيبا؛ بنفحص تلاجات توشيبا بزيارة منزلية وبنقول القطعة وتكلفتها قبل الإصلاح." },
          { q: "مين بيصلح تكييفات في الإسكندرية؟", a: "Maintenance Guide بتعمل صيانة تكييفات سبليت بزيارة منزلية في الإسكندرية والساحل الشمالي: تنظيف وفحص أعطال التبريد والتسريب. بنقول سبب العطل والقطعة وتكلفتها قبل الإصلاح، والحجز على 01278885772." },
          { q: "هل تخدمون كل مناطق الإسكندرية والساحل الشمالي؟", a: "نعم، نقدم زيارات منزلية في كل مناطق الإسكندرية والساحل الشمالي، وننسق الموعد حسب عنوانك ونوع الجهاز." },
          { q: "كيف أحجز فني صيانة؟", a: "اتصل على 01278885772، أو املأ نموذج الحجز بالموقع، أو راسلنا على واتساب 01558625259. نراجع المنطقة والعطل والموعد معك." },
          { q: "ما الأجهزة التي تصلحونها؟", a: "نصلح الثلاجات والغسالات والتكييفات والبوتاجازات والأفران والسخانات وغسالات الأطباق في المنزل." },
          { q: "هل تستقبل الفروع الزوار ٢٤ ساعة؟", a: "استقبال الزوار يوميًا من ٩ صباحًا حتى ١٢ منتصف الليل. استقبال المكالمات والطلبات متاح ٢٤ ساعة." },
        ].map((faq) => <div key={faq.q}><h3 className="mb-2 text-xl font-black text-slate-900">{faq.q}</h3><p className="text-lg font-bold leading-relaxed text-slate-600">{faq.a}</p></div>)}</div></div><div className="mx-auto max-w-3xl text-center mt-12"><h2 className="mb-6 text-4xl font-black text-slate-900">ما الخدمة التي تحتاجها؟</h2><p className="mb-8 text-lg font-bold text-slate-600">صيانة ثلاجات وغسالات وتكييفات وبوتاجازات وأفران وسخانات وغسالات أطباق في المنزل بكل مناطق الإسكندرية والساحل الشمالي.</p><nav aria-label="خدمات الصيانة في مناطق الإسكندرية" className="mb-8 grid gap-4 sm:grid-cols-2">{Object.values(applianceServices).map((service) => <a key={service.slug} href={`/${service.slug}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg font-black text-slate-900 underline decoration-orange-400 underline-offset-4 transition-colors hover:border-orange-500 hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">{service.shortTitle}</a>)}</nav><div className="mb-8">
<p className="mb-4 text-lg font-bold text-slate-600">صفحات المناطق اللي عندنا فيها شغل ومادة حقيقية:</p>
<nav aria-label="صفحات مناطق الصيانة في الإسكندرية" className="grid gap-3 text-lg font-black sm:grid-cols-2">
<a href="/smouha-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في سموحة</a>
<a href="/sidi-gaber-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في سيدي جابر</a>
<a href="/san-stefano-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في سان ستيفانو</a>
<a href="/sidi-bishr-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في سيدي بشر</a>
<a href="/mandara-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في المندرة</a>
<a href="/montaza-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في المنتزه</a>
<a href="/agami-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في العجمي</a>
<a href="/bitash-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في البيطاش</a>
<a href="/moharam-bek-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في محرم بك</a>
<a href="/syouf-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في السيوف</a>
<a href="/loran-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في لوران</a>
<a href="/maamoura-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في المعمورة</a>
<a href="/asafra-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في العصافرة</a>
<a href="/ganaklis-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في جناكليس</a>
<a href="/ibrahimia-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في الإبراهيمية</a>
<a href="/victoria-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في فيكتوريا</a>
<a href="/mustafa-kamel-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في مصطفى كامل</a>
<a href="/sporting-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في سبورتنج</a>
<a href="/north-coast-service" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 underline decoration-orange-400 underline-offset-4">صيانة في الساحل الشمالي</a>
</nav>
</div><a href="tel:01278885772" className="inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700"><Phone className="h-6 w-6" /> اتصل واحجز موعدك</a></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
