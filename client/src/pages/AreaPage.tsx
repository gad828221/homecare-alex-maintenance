import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import { MapPin, Phone, CheckCircle } from "lucide-react";
import { applianceServices } from "./ApplianceService";

export interface AreaPageData {
  slug: string;
  name: string; // الاسم الأساسي
  title: string;
  description: string;
  keywords: string;
  h1a: string;
  h1b: string;
  intro: string;
  neighborhoods: string[];
  branchTitle: string;
  branchText: string;
  faqs: { q: string; a: string }[];
  faults?: { title: string; text: string }[];
  streets?: string[];
  costTitle?: string;
  costText?: string;
  costPoints?: string[];
  arrival?: string;
}

export default function AreaPage({ data, heroCta = true }: { data: AreaPageData; heroCta?: boolean }) {
  const url = `https://www.maintenanceguide.life/${data.slug}`;
  const services = Object.values(applianceServices).map((service) => ({
    "@type": "Service",
    name: `${service.shortTitle} في ${data.name}`,
    serviceType: service.shortTitle,
    provider: { "@id": "https://www.maintenanceguide.life/#business" },
    areaServed: [
      { "@type": "Place", name: data.name },
      { "@type": "City", name: "Alexandria" },
      { "@type": "Place", name: "North Coast, Egypt" },
    ],
    url: `https://www.maintenanceguide.life/${service.slug}`,
    mainEntityOfPage: url,
  }));
  const schemas = [
    {
      "@context": "https://schema.org",
      "@graph": services,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://www.maintenanceguide.life/" },
        { "@type": "ListItem", position: 2, name: "مناطق الخدمة", item: "https://www.maintenanceguide.life/service-areas" },
        { "@type": "ListItem", position: 3, name: data.h1a + " " + data.h1b, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: data.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO title={data.title} description={data.description} keywords={data.keywords} />
      {schemas.map((s, i) => <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>)}
      <Header />
      <main>
        <section className="bg-slate-900 py-20 lg:py-28">
          <div className="container mx-auto px-4 text-right">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 font-black text-orange-200"><MapPin className="h-5 w-5" /> خدمة منزلية في {data.name}</div>
            <h1 className="mb-7 max-w-4xl text-4xl font-black leading-tight text-white md:text-6xl">{data.h1a}<br /><span className="text-orange-500">{data.h1b}</span></h1>
            <p className="max-w-3xl text-lg font-bold leading-relaxed text-slate-300 md:text-2xl">{data.intro}</p>
            {data.arrival && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base font-black text-orange-200"><CheckCircle className="h-5 w-5 shrink-0" /> {data.arrival}</p>
            )}
            {heroCta && (
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="/#booking-form" className="inline-flex items-center justify-center rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">احجز فني الآن</a>
                <a href="tel:01278885772" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/20 bg-white/10 px-8 py-5 text-lg font-black text-white hover:bg-white/20"><Phone className="h-5 w-5" /> اتصل الآن</a>
              </div>
            )}
          </div>
        </section>
        {data.faults && (
          <section className="bg-white py-16">
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 className="mb-6 text-3xl font-black text-slate-900">أشهر الأعطال اللي بنستقبلها في {data.name}</h2>
              <div className="grid gap-5">
                {data.faults.map((f) => (
                  <div key={f.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h3 className="mb-2 text-xl font-black text-slate-900">{f.title}</h3>
                    <p className="text-lg font-bold leading-relaxed text-slate-600">{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        <section className="bg-slate-50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-6 text-center text-3xl font-black text-slate-900">المناطق اللي بنزورها في {data.name}</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{data.neighborhoods.map((n) => <div key={n} className="flex items-center gap-2 rounded-2xl bg-white p-4 font-black text-slate-800 shadow-sm"><CheckCircle className="h-5 w-5 shrink-0 text-orange-600" />{n}</div>)}</div>
            <p className="mx-auto mt-6 max-w-3xl text-center text-lg font-bold leading-relaxed text-slate-600">بنغطي كل مناطق الإسكندرية والساحل الشمالي. اتصل على 01278885772 لتنسيق الزيارة حسب منطقتك ونوع الجهاز.</p>
          </div>
        </section>
        {data.streets && (
          <section className="bg-white py-16">
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 className="mb-4 text-3xl font-black text-slate-900">شوارع ومناطق بنشتغل فيها في {data.name}</h2>
              <p className="mb-5 text-lg font-bold leading-relaxed text-slate-600">دي شوارع ومناطق وصلنا منها طلبات فعلية في {data.name}، وبنغطي باقي الشوارع القريبة منها.</p>
              <div className="flex flex-wrap gap-3">{data.streets.map((s) => <span key={s} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-black text-slate-800">{s}</span>)}</div>
            </div>
          </section>
        )}
        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-4 text-3xl font-black text-slate-900">{data.branchTitle}</h2>
            <p className="text-lg font-bold leading-relaxed text-slate-600">{data.branchText}</p>
          </div>
        </section>
        {data.costTitle && data.costText && (
          <section className="bg-slate-50 py-16">
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 className="mb-4 text-3xl font-black text-slate-900">{data.costTitle}</h2>
              <p className="text-lg font-bold leading-relaxed text-slate-600">{data.costText}</p>
              {data.costPoints && (
                <ul className="mt-5 grid gap-3">
                  {data.costPoints.map((c) => (
                    <li key={c} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 font-bold text-slate-800">
                      <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4">
            <h2 className="mb-6 text-center text-3xl font-black text-slate-900">الأجهزة اللي بنصلحها في {data.name}</h2>
            <nav aria-label={`خدمات الصيانة في ${data.name}`} className="mb-6 grid gap-4 sm:grid-cols-2">{Object.values(applianceServices).map((service) => <a key={service.slug} href={`/${service.slug}`} className="rounded-2xl border border-slate-200 bg-white p-5 text-lg font-black text-slate-900 underline decoration-orange-400 underline-offset-4 hover:border-orange-500 hover:text-orange-700">{service.shortTitle}</a>)}</nav>
            <p className="mx-auto mb-4 max-w-3xl text-center text-lg font-bold leading-relaxed text-slate-600">لو المشكلة في الغسالة تحديدًا، صفحة <a href="/washing-machine-service" className="font-black text-orange-700 underline underline-offset-4">صيانة الغسالات في الإسكندرية</a> فيها الأعطال الشائعة وطريقة الفحص خطوة بخطوة، ولو المشكلة في التبريد، ابدأ من <a href="/refrigerator-service" className="font-black text-orange-700 underline underline-offset-4">صيانة الثلاجات</a>.</p>
            <p className="text-center text-lg font-bold text-slate-600">شوف كل <a href="/service-areas" className="font-black text-orange-700 underline underline-offset-4">مناطق خدمة الصيانة في الإسكندرية</a>.</p>
          </div>
        </section>
        <section id="booking" className="bg-slate-50 py-16 scroll-mt-24">
          <div className="container mx-auto px-4">
            <h2 className="mb-4 text-center text-3xl font-black text-slate-900">احجز زيارة فني في {data.name}</h2>
            <p className="mx-auto mb-7 max-w-2xl text-center font-bold leading-relaxed text-slate-600">ابعت بياناتك وهنكلمك لتأكيد المنطقة والموعد، وبنقولك القطعة وتكلفتها قبل أي إصلاح.</p>
            <div className="mx-auto max-w-2xl rounded-3xl bg-white p-2 shadow-2xl">
              <BookingForm defaultService={`صيانة أجهزة منزلية في ${data.name}`} />
            </div>
          </div>
        </section>
        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-6 text-3xl font-black text-slate-900">أسئلة شائعة عن الخدمة في {data.name}</h2>
            {data.faqs.map((f) => <div key={f.q} className="mb-5"><h3 className="mb-2 text-xl font-black text-slate-900">{f.q}</h3><p className="text-lg font-bold leading-relaxed text-slate-600">{f.a}</p></div>)}
            <a href="tel:01278885772" className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700"><Phone className="h-6 w-6" /> اتصل واحجز موعدك</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
