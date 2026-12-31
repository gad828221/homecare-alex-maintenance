import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import { CheckCircle, ChevronDown, Clock, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react";
import { brandFaultPages } from "./brandFaultData";
import type { BrandFaultPageData } from "./brandFaultData";
import { APPLIANCE_SAFETY } from "./applianceSafetyData";

const SITE = "https://www.maintenanceguide.life";

export default function BrandFaultPage({ page }: { page: BrandFaultPageData }) {
  const url = `${SITE}/${page.slug}`;
  const safety = APPLIANCE_SAFETY[page.applianceSlug];
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${page.appliance} ${page.brand} — ${page.faultLabel} — صيانة في الإسكندرية`,
    serviceType: "Appliance Repair Service",
    provider: { "@id": `${SITE}/#business` },
    areaServed: [
      { "@type": "City", name: "Alexandria" },
      { "@type": "Place", name: "North Coast, Egypt" },
    ],
    description: page.description,
    url,
    mainEntityOfPage: url,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const breadcrumbItems = [
    { name: "الرئيسية", item: `${SITE}/` },
    { name: page.applianceLabel, item: `${SITE}/${page.applianceSlug}` },
    ...(page.brandSlug ? [{ name: `${page.appliance} ${page.brand}`, item: `${SITE}/${page.brandSlug}` }] : []),
    { name: `${page.faultLabel} — ${page.appliance} ${page.brand}`, item: url },
  ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO title={page.title} description={page.description} keywords={`${page.appliance} ${page.brand} ${page.faultLabel} الإسكندرية, صيانة ${page.appliance} ${page.brand}, ${page.faultLabel} ${page.appliance} ${page.brand}`} />
      <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      <Header />
      <main>
        <section className="bg-slate-900 pb-40 pt-20 lg:pb-48 lg:pt-28">
          <div className="container mx-auto px-4 text-right">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 font-black text-orange-200">
              <MapPin className="h-5 w-5" /> {page.appliance} {page.brand} — {page.faultLabel}
            </div>
            <h1 className="mb-7 max-w-5xl text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              {page.h1a}
              {page.h1b ? <><br /><span className="text-orange-500">{page.h1b}</span></> : null}
            </h1>
            <p className="mb-8 max-w-3xl text-lg font-bold leading-relaxed text-slate-300 md:text-2xl">{page.intro}</p>
            <div id="contact" className="mt-2 flex flex-wrap gap-4">
              <a href="#booking" className="inline-flex items-center justify-center rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">احجز فني الآن</a>
              <a href="tel:01278885772" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/20 bg-white/10 px-8 py-5 text-lg font-black text-white hover:bg-white/20"><Phone className="h-5 w-5" /> اتصل الآن</a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-black text-orange-100 md:text-base">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-orange-400" /> ضمان ٦ شهور على الإصلاح (سنة في حالات)</span>
              <span className="inline-flex items-center gap-2"><Wrench className="h-5 w-5 shrink-0 text-orange-400" /> قطع غيار أصلية أو بديلة</span>
            </div>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-5 text-3xl font-black text-slate-900">الشكوى زي ما وصلتنا</h2>
            <p className="mb-6 text-lg font-bold leading-relaxed text-slate-600">{page.complaintsIntro}</p>
            <ul className="mb-8 flex flex-wrap gap-3">
              {page.quotes.map((quote) => (
                <li key={quote} className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 font-black text-orange-800">«{quote}»</li>
              ))}
            </ul>
            <div className="grid gap-5 md:grid-cols-2">
              {page.quoteNotes.map((item) => (
                <div key={item.q} className="rounded-3xl bg-slate-50 p-6">
                  <h3 className="mb-2 text-lg font-black text-slate-900">{item.q}</h3>
                  <p className="font-bold leading-relaxed text-slate-600">{item.a}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 rounded-2xl border border-slate-200 p-5 font-bold leading-relaxed text-slate-700">{page.note}</p>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-5 text-3xl font-black text-slate-900">الفحص في {page.appliance} {page.brand} بيبدأ منين؟</h2>
            <p className="text-lg font-bold leading-relaxed text-slate-600">{page.angle}</p>
          </div>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 text-center text-3xl font-black text-slate-900">السبب بيروح فين</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {page.causes.map((cause) => (
                <div key={cause.title} className="rounded-3xl bg-white p-6 text-right shadow-lg shadow-slate-200/50">
                  <CheckCircle className="mb-3 h-7 w-7 text-orange-600" />
                  <h3 className="mb-2 text-lg font-black leading-relaxed text-slate-900">{cause.title}</h3>
                  <p className="font-bold leading-relaxed text-slate-600">{cause.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-6 text-3xl font-black text-slate-900">{page.chainHeading}</h2>
            <ol className="space-y-4">
              {page.chain.map((step, index) => (
                <li key={step} className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-600 font-black text-white">{index + 1}</span>
                  <span className="text-lg font-bold leading-relaxed text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-6 text-3xl font-black text-slate-900">{page.checksHeading}</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {page.checks.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-2xl bg-white p-4 font-bold leading-relaxed text-slate-700">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />{item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {safety && (
          <section className="bg-white py-16" aria-labelledby="fault-safety-heading">
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 id="fault-safety-heading" className="mb-4 text-3xl font-black text-slate-900">{safety.preCheckHeading}</h2>
              <p className="mb-6 font-bold leading-relaxed text-slate-600">{safety.preCheckIntro}</p>
              <ul className="mb-10 grid gap-3 md:grid-cols-2">
                {safety.preCheck.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 font-bold leading-relaxed text-slate-700">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />{item}
                  </li>
                ))}
              </ul>
              <div className="rounded-3xl border border-orange-200 bg-orange-50 p-6">
                <h2 className="mb-3 text-2xl font-black text-slate-900">{safety.urgencyHeading}</h2>
                <ul className="space-y-2">
                  {safety.urgency.map((item) => (
                    <li key={item} className="flex items-start gap-3 font-bold leading-relaxed text-slate-800">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />{item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 font-bold leading-relaxed text-slate-700">{safety.urgencyNote}</p>
              </div>
            </div>
          </section>
        )}

        <section className="bg-white py-16">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-6 text-3xl font-black text-slate-900">طريقة الشغل خطوة بخطوة</h2>
            <ol className="space-y-4">
              {page.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-600 font-black text-white">{index + 1}</span>
                  <span className="text-lg font-bold leading-relaxed text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 p-5 text-center"><Clock className="mx-auto mb-2 h-7 w-7 text-orange-600" /><p className="font-black text-slate-900">حجز سريع</p><p className="font-bold text-slate-600">نتواصل لتأكيد الموعد</p></div>
              <div className="rounded-2xl border border-slate-200 p-5 text-center"><ShieldCheck className="mx-auto mb-2 h-7 w-7 text-orange-600" /><p className="font-black text-slate-900">ضمان مكتوب</p><p className="font-bold text-slate-600">شهادة رقمية بعد الإصلاح</p></div>
              <div className="rounded-2xl border border-slate-200 p-5 text-center"><Wrench className="mx-auto mb-2 h-7 w-7 text-orange-600" /><p className="font-black text-slate-900">قطعة واضحة</p><p className="font-bold text-slate-600">نوعها وتكلفتها قبل البدء</p></div>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-14">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-4 text-2xl font-black text-slate-900">صفحات بتفيدك قبل الحجز</h2>
            <ul className="space-y-3 text-lg font-bold leading-relaxed text-slate-700">
              {page.related.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="font-black text-orange-700 underline underline-offset-4">{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-8 text-center text-3xl font-black text-slate-900">أسئلة شائعة عن {page.appliance} {page.brand} — {page.faultLabel}</h2>
              <div className="space-y-4">
                {page.faqs.map((faq) => (
                  <details key={faq.q} className="group rounded-2xl bg-slate-50 p-5 shadow-sm">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-black text-slate-900 [&::-webkit-details-marker]:hidden">
                      <span>{faq.q}</span>
                      <ChevronDown className="h-5 w-5 shrink-0 text-orange-600 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="mt-3 leading-8 font-bold text-slate-600">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="booking" className="bg-slate-50 pb-36 pt-16 scroll-mt-24 md:pb-40 md:pt-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-4 text-center text-3xl font-black text-slate-900 md:text-4xl">احجز {page.appliance} {page.brand} الآن</h2>
            <p className="mx-auto mb-7 max-w-2xl text-center font-bold leading-relaxed text-slate-600">أرسل بياناتك وسنتواصل معك لتأكيد المنطقة والموعد والتفاصيل قبل بدء الإصلاح.</p>
            <div className="mx-auto max-w-2xl rounded-3xl bg-white p-2 shadow-2xl">
              <BookingForm defaultService={`صيانة ${page.appliance} ${page.brand}`} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function BrandFaultRoute({ slug }: { slug?: string }) {
  const key = slug || (typeof window === "undefined" ? "" : window.location.pathname.replace(/^\//, "").replace(/\/$/, ""));
  const page = brandFaultPages.find((entry) => entry.slug === key);
  if (!page) return null;
  return <BrandFaultPage page={page} />;
}
