import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Droplets, Phone, CheckCircle, Wrench, AlertTriangle } from "lucide-react";

const title = "التلاجة بتنقط ميه من جوه؟ الأسباب والحل خطوة بخطوة";
const h1 = "التلاجة بتنقط ميه من جوه: الأسباب والحل";
const description =
  "ميه تحت درج الخضار مش شرط كسر ولا تسريب فريون. خطوات بسيطة: فصل الفيشة، تنضيف فتحة الصرف، وظبط الباب والجوان، وامتى تكون محتاجة فني.";

const slug = "fridge-water-leak";

type Block = { heading: string; intro?: string; items?: string[]; ordered?: boolean; outro?: string; linkHref?: string; linkLabel?: string };

const blocks: Block[] = [
  {
    heading: "الميه اللي تحت درج الخضار جاية منين؟",
    intro: "أول حاجة: الميه اللي بتلاقيها تحت درج الخضار غالبًا مش كسر ولا تسريب فريون. الأسباب الحقيقية بتبدأ من فتحة الصرف اللي بتتسد، أو من باب مش بيقفل كويس.",
  },
  {
    heading: "الخطوة ١: افصل الفيشة الأول",
    intro: "افصل فيشة التلاجة من الكهربا قبل أي حاجة. متشتغلش وإيدك في ميه والتلاجة شغالة.",
  },
  {
    heading: "الخطوة ٢: فتحة الصرف",
    intro: "افتح التلاجة وبص على فتحة الصرف اللي ورا آخر رف في ضهرها من جوه. لو الفتحة مسدودة ببواقي أكل أو تلج، سلكها بخلة خشب أو شفاطة بالراحة.",
    items: [
      "ممنوع سلك معدن أو مفك في الفتحة: بيخرّم خرطوم الصرف والمشكلة تكبر.",
    ],
    outro: "بعد ما تنضف الفتحة، سيب التلاجة شغالة وراقب الميه تحت درج الخضار يوم.",
  },
  {
    heading: "الخطوة ٣: الباب والجوان",
    intro: "الباب لازم يقفل ويشفط. امسح الجوان (الكاوتشة) بميه دافية، وشوف مفيش علبة أو كيس حاشر الباب ومخليه ميقفلش.",
    outro: "الباب الموارب معناه هوا سخن داخل، والنتيجة تكثيف وميه على طول.",
  },
  {
    heading: "لسه بتنقط بعد يوم؟ يبقى السدد مش عند الفتحة بس",
    intro: "لو الميه لسه بتيجي بعد يوم، السدد مش عند الفتحة بس: ده لتحت في خرطوم الصرف لحد الحوض اللي فوق الماتور. وفي النوفروست، فتحة الصرف بتجمد بسبب مشكلة في سخان الديفروست أو التايمر أو الثرموفيوز.",
    outro: "هنا متفتحش ضهر التلاجة ومتفكش حاجة بنفسك. دي شغلانة فني، عشان ميبوظش الفوم والخرطوم.",
    linkHref: "/refrigerator-service",
    linkLabel: "صيانة ثلاجات بالإسكندرية",
  },
];

const techSigns = [
  "الميه لسه بتيجي بعد تنضيف فتحة الصرف وظبط الباب والجوان.",
  "الميه بترجع تاني بعد يوم من التنضيف.",
  "فتحة الصرف بتتجمد تاني في تلاجة نوفروست.",
];

const faqs = [
  {
    q: "ليه التلاجة بتعرق من جوه؟",
    a: "لأن الباب موارب أو مش بيقفل ويشفط، فالهوا السخن بيدخل، والنتيجة تكثيف وميه على طول.",
  },
  {
    q: "ليه الميه بتتجمع تحت درج الخضار؟",
    a: "الميه اللي مش بتنزل من فتحة الصرف بتتجمع تحت درج الخضار. ده غالبًا مش كسر ولا تسريب فريون، وأشهر سببه الفتحة مسدودة ببواقي أكل أو تلج، أو الباب مش بيقفل كويس.",
  },
  {
    q: "امتى تكون محتاجة فني؟",
    a: "لو الميه لسه بتنقط بعد يوم من تنضيف فتحة الصرف وظبط الباب والجوان. ساعتها السدد في خرطوم الصرف لحد الحوض اللي فوق الماتور، أو فتحة النوفروست بتجمد بسبب سخان الديفروست أو التايمر أو الثرموفيوز، ودي شغلانة فني عشان الضهر ميتفتحش والفوم والخرطوم ميبوظوش.",
  },
];

const SERVICE_HREF = "/refrigerator-service";
const SERVICE_LABEL = "صيانة ثلاجات بالإسكندرية";
const KEYWORDS = "التلاجة بتنقط ميه, ميه تحت درج الخضار, تصريف التلاجة مسدود, صيانة ثلاجات الإسكندرية, ميه جوه التلاجة";
const SERVICE_NAME = "الثلاجات";

export default function ArticleFridgeWaterLeak() {
  const url = `https://www.maintenanceguide.life/articles/${slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    description,
    inLanguage: "ar",
    author: { "@type": "Organization", name: "Maintenance Guide" },
    publisher: { "@type": "Organization", name: "Maintenance Guide" },
    mainEntityOfPage: url,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://www.maintenanceguide.life/" },
      { "@type": "ListItem", position: 2, name: h1, item: url },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO title={title} description={description} keywords={KEYWORDS} />
      <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <Header />
      <main>
        <section className="bg-slate-900 py-20 lg:py-28">
          <div className="container mx-auto px-4 text-right">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 font-black text-orange-200">
              <Droplets className="h-5 w-5" /> دليل أعطال {SERVICE_NAME}
            </div>
            <h1 className="mb-7 max-w-4xl text-4xl font-black leading-tight text-white md:text-5xl">{h1}</h1>
            <p className="max-w-3xl text-lg font-bold leading-relaxed text-slate-300 md:text-2xl">{description}</p>
          </div>
        </section>

        <article className="bg-white py-16">
          <div className="container mx-auto max-w-3xl px-4 space-y-14">
            {blocks.map((block) => (
              <section key={block.heading}>
                <h2 className="mb-4 text-3xl font-black text-slate-900">{block.heading}</h2>
                {block.intro && (
                  <p className="mb-6 text-lg font-bold leading-relaxed text-slate-600">{block.intro}</p>
                )}
                {block.items && (block.ordered ? (
                  <ol className="space-y-4">
                    {block.items.map((item, i) => (
                      <li key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 font-bold leading-relaxed text-slate-800">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-black text-white">{i + 1}</span>
                        {item}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="space-y-4">
                    {block.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 font-bold leading-relaxed text-slate-800">
                        <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-orange-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ))}
                {block.outro && (
                  <p className="mt-6 text-lg font-bold leading-relaxed text-slate-600">{block.outro}</p>
                )}
                {block.linkHref && (
                  <p className="mt-4 text-lg font-black"><a href={block.linkHref} className="text-orange-700 underline underline-offset-4 hover:text-orange-800">{block.linkLabel}</a></p>
                )}
              </section>
            ))}

            <section>
              <h2 className="mb-4 text-3xl font-black text-slate-900">امتى تكلم فني؟</h2>
              <ul className="space-y-4">
                {techSigns.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 font-bold leading-relaxed text-slate-800">
                    <CheckCircle className="mt-1 h-5 w-5 shrink-0 text-orange-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-3xl bg-slate-900 p-8 text-right">
              <h2 className="mb-4 text-3xl font-black text-white">إزاي بنشتغل</h2>
              <p className="mb-4 text-lg font-bold leading-relaxed text-slate-300">
                الفني بيفحص في البيت ويحدد سبب العطل، ولو الحالة محتاجة فك الضهر أو شغل في خرطوم الصرف أو نظام الديفروست بيعملها بأدواته. وبنقولك القطعة وتكلفتها قبل التنفيذ، ومفيش شغل بيتم من غير موافقتك.
              </p>
              <p className="mb-8 text-sm font-bold leading-relaxed text-slate-400">
                المقال معلومات عامة، وتحديد العطل الفعلي بيتم بالفحص.
              </p>
              <a
                href={SERVICE_HREF}
                className="inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl transition-colors hover:bg-orange-700"
              >
                <Wrench className="h-6 w-6" /> {SERVICE_LABEL}
              </a>
            </section>

            <section>
              <h2 className="mb-4 text-3xl font-black text-slate-900">أسئلة شائعة</h2>
              <div className="space-y-4">
                {faqs.map((f) => (
                  <div key={f.q} className="rounded-2xl bg-slate-50 p-5">
                    <h3 className="mb-2 text-xl font-black text-slate-900">{f.q}</h3>
                    <p className="font-bold leading-relaxed text-slate-700">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="pb-24 text-center">
              <a href="tel:01278885772" className="inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">
                <Phone className="h-6 w-6" /> اتصل واحجز موعدك
              </a>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
