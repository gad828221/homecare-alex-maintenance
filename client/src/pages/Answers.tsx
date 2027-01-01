import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Phone, MessageCircle, MapPin, ShieldCheck, Wrench } from "lucide-react";

const WHATSAPP_MSG = `أهلًا، أنا جاي من صفحة الأسئلة والأجوبة على موقع Maintenance Guide ومحتاج صيانة جهاز منزلي في الإسكندرية.
اسم العميل:
نوع الجهاز:
العنوان:
وصف العطل:`;
const WHATSAPP_URL = `https://wa.me/201558625259?text=${encodeURIComponent(WHATSAPP_MSG)}`;

type QA = { q: string; a: string };

const businessFacts: { label: string; value: string }[] = [
  { label: "اسم النشاط", value: "Maintenance Guide" },
  { label: "التخصص", value: "صيانة وإصلاح الأجهزة المنزلية بزيارة منزلية" },
  { label: "نطاق الخدمة", value: "كل مناطق الإسكندرية والساحل الشمالي" },
  { label: "الفروع", value: "سان ستيفانو (الفرع الرئيسي) · المندرة – شارع ٤٥ بحري · سيدي بشر – شارع العاشر من رمضان" },
  { label: "استقبال الطلبات", value: "٢٤ ساعة طول أيام الأسبوع على 01278885772" },
  { label: "الضمان", value: "شهادة ضمان رقمية مع كل إصلاح، مدتها ٦ شهور أو سنة حسب الحالة" },
];

const sections: { title: string; intro: string; items: QA[] }[] = [
  {
    title: "إجابات مباشرة لأسئلة بتتسأل كتير",
    intro: "إجابة قصيرة في أول سطر، وبعدها التفاصيل. كل الإجابات عن خدمة Maintenance Guide نفسها في الإسكندرية.",
    items: [
      {
        q: "مين بيصلح تلاجات في الإسكندرية؟",
        a: "Maintenance Guide خدمة صيانة تلاجات بزيارة منزلية في كل مناطق الإسكندرية. الفني بييجي البيت، بيفحص الثلاجة ويقول سبب العطل والقطعة وتكلفتها قبل أي إصلاح، وبعد الإصلاح بتاخد شهادة ضمان مكتوبة مدتها ٦ شهور أو سنة حسب الحالة. بنغطي سان ستيفانو والرمل وسموحة وسيدي جابر وسيدي بشر والمنتزه والعصافرة والمندرة وميامي وأبو قير والعجمي والدخيلة والساحل الشمالي، واستقبال الطلبات ٢٤ ساعة على 01278885772.",
      },
      {
        q: "إيه رقم صيانة تلاجات توشيبا في الإسكندرية؟",
        a: "رقم استقبال طلبات صيانة تلاجات توشيبا في الإسكندرية هو 01278885772، ومتاح ٢٤ ساعة. Maintenance Guide خدمة صيانة مستقلة، مش وكيل رسمي ولا مركز معتمد لتوشيبا — بنفحص تلاجات توشيبا وغيرها بزيارة منزلية، وبنقول القطعة وتكلفتها قبل الإصلاح، والضمان ٦ شهور أو سنة حسب الحالة.",
      },
      {
        q: "مين بيصلح بوتاجاز في سيدي بشر؟",
        a: "Maintenance Guide بتصلح بوتاجازات في سيدي بشر بزيارة منزلية، وعندها فرع في سيدي بشر بشارع العاشر من رمضان. بنغطي كمان المنتزه والعصافرة والمندرة وميامي وأبو قير، وبنستقبل الطلبات ٢٤ ساعة على 01278885772. الفحص بيشمل سبب العطل والقطعة المطلوبة وتكلفتها قبل التنفيذ، والضمان ٦ شهور أو سنة حسب الحالة.",
      },
      {
        q: "مين بيصلح تكييفات في الإسكندرية؟",
        a: "Maintenance Guide بتعمل صيانة تكييفات سبليت بزيارة منزلية في الإسكندرية والساحل الشمالي. الشغل بيشمل التنظيف وفحص أعطال التبريد والتسريب وضبط الوحدة، وبنقول سبب العطل والقطعة وتكلفتها قبل الإصلاح. استقبال الطلبات ٢٤ ساعة على 01278885772، والضمان ٦ شهور أو سنة حسب الحالة.",
      },
      {
        q: "مين فني صيانة غسالات في سموحة؟",
        a: "فني صيانة الغسالات بيوصل لسموحة من Maintenance Guide، وبنغطي سموحة وسيدي جابر وكل مناطق الإسكندرية بزيارة منزلية. بنفحص الغسالة العادية والأوتوماتيك وفوق الأوتوماتيك، وبنقول سبب العطل والقطعة وتكلفتها قبل أي إصلاح، مع شهادة ضمان ٦ شهور أو سنة حسب الحالة. الحجز على 01278885772.",
      },
    ],
  },
  {
    title: "مين بيصلح الأجهزة المنزلية في الإسكندرية؟",
    intro: "أسئلة عن النشاط ونوع الأجهزة اللي بنشتغل عليها.",
    items: [
      {
        q: "مين بيصلح غسالات في الإسكندرية؟",
        a: "Maintenance Guide خدمة صيانة أجهزة منزلية مستقلة في الإسكندرية، وبتغطي كل مناطق المحافظة والساحل الشمالي. بنستقبل الطلبات ٢٤ ساعة على 01278885772، وبننسّق زيارة فني للعنوان في الموعد اللي يناسبك.",
      },
      {
        q: "إيه الأجهزة اللي بتصلحوها؟",
        a: "الثلاجات، الغسالات الأوتوماتيك وفوق الأوتوماتيك، التكييفات السبليت، البوتاجازات والأفران، السخانات الكهرباء والغاز، وغسالات الأطباق — كلها بزيارة منزلية داخل الإسكندرية والساحل الشمالي.",
      },
      {
        q: "بتصلحوا ماركات معينة بس؟",
        a: "بنفحص معظم الماركات المتداولة في السوق المصري، زي LG وسامسونج وتوشيبا وزانوسي وبيكو ووايت ويل وهوفر وإندسيت وأريستون وشارب وفريش ويونيون إير. Maintenance Guide خدمة مستقلة، ومش وكيل رسمي ولا مركز معتمد لأي ماركة.",
      },
      {
        q: "الفني بييجي البيت ولا الجهاز بيتنقل؟",
        a: "الأساس إن الخدمة بتحصل في البيت. لو الحالة محتاجة نقل الجهاز، بيتفق على ده قبل أي خطوة، والعميل بياخد إيصال استلام بالجهاز.",
      },
    ],
  },
  {
    title: "التكلفة والضمان وقطع الغيار",
    intro: "أسئلة عن اللي بتدفعه وإيه اللي بتاخده مقابل الإصلاح.",
    items: [
      {
        q: "إمتى بعرف تكلفة الإصلاح؟",
        a: "بنشرح سبب العطل والتكلفة المتوقعة قبل بدء أي إصلاح. وبنقولك القطعة وتكلفتها قبل التنفيذ، ومفيش شغل بيتم من غير موافقتك.",
      },
      {
        q: "قطع الغيار أصلية ولا بديلة؟",
        a: "بنستخدم قطع غيار أصلية أو بديلة حسب المتاح وحالة الجهاز، وبنوضح نوع القطعة وتكلفتها قبل الإصلاح عشان تقرر قبل ما نبدأ.",
      },
      {
        q: "فيه ضمان على الإصلاح؟",
        a: "أيوه. مع كل إصلاح بتاخد شهادة ضمان رقمية، والمدة بتتحدد لكل حالة — ٦ شهور أو سنة — وبتتكتب على الشهادة بتاريخ البداية والانتهاء.",
      },
      {
        q: "لو نفس العطل رجع تاني أعمل إيه؟",
        a: "بلّغنا على 01278885772 وابعت رقم الأوردر أو صورة شهادة الضمان، وهنراجع الحالة في إطار مدة الضمان المكتوبة على الشهادة.",
      },
      {
        q: "الدفع إزاي؟",
        a: "بتدفع بعد ما الشغل يخلص، كاش أو محفظة موبايل أو إنستاباي. والتكلفة بتتقالك قبل ما نبدأ أي شغل.",
      },
    ],
  },
  {
    title: "المناطق والفروع",
    intro: "أسئلة عن التغطية والفروع ومواعيد استقبال الزوار.",
    items: [
      {
        q: "بتخدموا سان ستيفانو؟",
        a: "أيوه، والفرع الرئيسي لـ Maintenance Guide في سان ستيفانو: ٦ شارع عزيز كحيل، متفرع من شارع محمد باشا سعيد. وزيارة الفني بتتنسّق على العنوان اللي تحدده.",
      },
      {
        q: "فيه صيانة ثلاجات في سموحة وسيدي جابر؟",
        a: "بنغطي سموحة وسيدي جابر وكل مناطق الإسكندرية. اتصل على 01278885772 وقول المنطقة ونوع الجهاز، وبنحدد أقرب موعد متاح.",
      },
      {
        q: "بتخدموا سيدي بشر والمنتزه والعصافرة والمندرة؟",
        a: "أيوه. عندنا فرع في سيدي بشر (شارع العاشر من رمضان) وفرع في المندرة (٤٥ بحري)، والفريق بيغطي سيدي بشر والمنتزه والعصافرة والمندرة وميامي وأبو قير.",
      },
      {
        q: "الساحل الشمالي داخل التغطية؟",
        a: "أيوه، تغطية Maintenance Guide بتشمل كل الإسكندرية والساحل الشمالي، والموعد بيتحدد حسب المنطقة ونوع الجهاز.",
      },
      {
        q: "إمتى الفروع بتفتح؟",
        a: "استقبال الزوار في الفروع من ٩ صباحًا لحد ١٢ منتصف الليل طول أيام الأسبوع. أما استقبال المكالمات والطلبات فمتاح ٢٤ ساعة.",
      },
    ],
  },
  {
    title: "الحجز والتواصل",
    intro: "إزاي تحجز، وإيه اللي محتاجين نعرفه منك.",
    items: [
      {
        q: "إزاي أحجز فني صيانة؟",
        a: "اتصل على 01278885772، أو ابعت على واتساب 01558625259، أو املأ نموذج الحجز على الموقع. محتاجين اسمك ورقم تليفونك والمنطقة ونوع الجهاز ووصف العطل.",
      },
      {
        q: "الفني بيوصل في نفس اليوم؟",
        a: "بننسّق أقرب موعد متاح حسب المنطقة ونوع الجهاز، وبنأكد الميعاد معاك قبل الزيارة.",
      },
      {
        q: "بتشتغلوا يوم الجمعة؟",
        a: "أيوه، استقبال الطلبات شغال ٢٤ ساعة طول أيام الأسبوع، والفروع بتستقبل الزوار لحد ١٢ منتصف الليل.",
      },
    ],
  },
  {
    title: "أعطال شائعة وإمتى تحتاج فني",
    intro: "خطوات بسيطة تعملها الأول، وعلامات إن العطل محتاج فحص.",
    items: [
      {
        q: "الثلاجة شغالة بس مش بتبرد — أعمل إيه؟",
        a: "اتأكد إن الباب بيقفل كويس، وإن فيه مسافة تهوية ورا الثلاجة، وإن الثرموستات على درجة مناسبة. لو التبريد لسه ضعيف، الأفضل تحجز فحص قبل ما العطل يكبر.",
      },
      {
        q: "الثلاجة بتعمل ميه تحتها؟",
        a: "في الغالب ميه تكثيف ومجرى تصريف مسدود، مش كسر ولا تسريب فريون. افصل الفيشة الأول، وبعدين سلك فتحة الصرف اللي ورا آخر رف من جوه بخلة خشب أو شفاطة (ممنوع سلك معدن أو مفك)، وظبط الباب والجوان. الخطوات كاملة في دليل «التلاجة بتنقط ميه من جوه».",
      },
      {
        q: "الغسالة مش بتصرف الميه؟",
        a: "ابدأ بالتأكد إن خرطوم الصرف مش متني وإن فلتر الطلمبة مش مسدود. لو المشكلة مستمرة، السبب ممكن يكون الطلمبة أو الحساسات أو اللوحة، والفني بيحدده بالفحص.",
      },
      {
        q: "التكييف مش بيبرّد؟",
        a: "نضّف الفلتر واتأكد إن الوحدة الخارجية شغالة. لو التبريد لسه ضعيف، الفحص بيحدد إذا كانت المشكلة فريون أو تسريب أو حاجة في الوحدة نفسها.",
      },
      {
        q: "السخان الكهربائي مش بيسخّن؟",
        a: "اتأكد الأول إن القاطع شغال وإن السخان متوصّل بالكهربا، وإن الترموستات مش على أقل درجة. لو لسه بيسخّن ببطء أو المية بتبرد بسرعة، الأفضل فحص قبل ما تغيّر أي قطعة.",
      },
      {
        q: "السخان بيسرّب ميه؟",
        a: "اقفل محبس الميه وافصل الكهربا عن السخان قبل أي حاجة، ومتستخدمهوش لحد ما حد يكشف عليه. التسريب ممكن يكون من الجوان أو الوصلة أو جسم السخان، والفحص بيحدد المصدر.",
      },
      {
        q: "البوتاجاز مش بيولّع؟",
        a: "لو الشعلة مش بتولّع في عين واحدة بس، غالبًا الرأس أو الفتحة مسدودة ومحتاجة تنظيف. ولو فيه ريحة غاز، اقفل المحبس وافتح الشبابيك واتصل بطوارئ الغاز على 129، ومتستخدمش البوتاجاز قبل الفحص.",
      },
    ],
  },
];

const allFaqs = sections.flatMap((section) => section.items);

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: allFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://www.maintenanceguide.life/" },
    { "@type": "ListItem", position: 2, name: "أسئلة وأجوبة", item: "https://www.maintenanceguide.life/answers" },
  ],
};

export default function Answers() {
  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO
        title="أسئلة وأجوبة صيانة الأجهزة المنزلية في الإسكندرية"
        description="إجابات مباشرة عن صيانة الثلاجات والغسالات والتكييفات في الإسكندرية: الأجهزة والماركات، والتكلفة، وقطع الغيار، والضمان، الفروع، ومناطق الخدمة. اتصل 01278885772."
        keywords="أسئلة صيانة أجهزة منزلية الإسكندرية, مين بيصلح غسالات في الإسكندرية, صيانة ثلاجات سان ستيفانو, صيانة غسالات سموحة, ضمان صيانة الأجهزة المنزلية"
      />
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      <Header />
      <main>
        <section className="bg-slate-900 py-16 lg:py-24">
          <div className="container mx-auto max-w-5xl px-4 text-right">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 font-black text-orange-200">
              <Wrench className="h-5 w-5" /> أسئلة وأجوبة
            </div>
            <h1 className="mb-6 max-w-full text-[clamp(1.55rem,4vw,3rem)] font-black leading-[1.3] text-white [overflow-wrap:anywhere]">
              <span className="block">أسئلة الناس بتسألها</span>
              <span className="block text-orange-500">عن صيانة الأجهزة المنزلية في الإسكندرية</span>
            </h1>
            <p className="max-w-3xl text-[clamp(1rem,1.7vw,1.35rem)] font-bold leading-relaxed text-slate-300">
              إجابات مباشرة عن الأجهزة والماركات، والتكلفة، وقطع الغيار، والضمان، والفروع، ومناطق الخدمة. لو سؤالك مش موجود، اتصل على 01278885772.
            </p>
          </div>
        </section>

        <section className="bg-slate-50 py-16">
          <div className="container mx-auto max-w-4xl px-4">
            <h2 className="mb-6 text-3xl font-black text-slate-900">بطاقة النشاط في سطور</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              {businessFacts.map((fact) => (
                <div key={fact.label} className="rounded-2xl bg-white p-5 shadow-sm">
                  <dt className="mb-1 text-sm font-black text-orange-700">{fact.label}</dt>
                  <dd className="text-lg font-bold leading-relaxed text-slate-700">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {sections.map((section, index) => (
          <section key={section.title} className={index % 2 === 0 ? "bg-white py-16" : "bg-slate-50 py-16"}>
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 className="mb-3 text-3xl font-black text-slate-900">{section.title}</h2>
              <p className="mb-8 text-lg font-bold text-slate-600">{section.intro}</p>
              <div className="space-y-7">
                {section.items.map((item) => (
                  <div key={item.q}>
                    <h3 className="mb-2 text-xl font-black text-slate-900">{item.q}</h3>
                    <p className="text-lg font-bold leading-relaxed text-slate-600">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}

        <section className="bg-white py-12">
          <div className="container mx-auto max-w-4xl px-4 text-right">
            <h2 className="mb-4 text-2xl font-black text-slate-900">أدلة تفصيلية</h2>
            <ul className="space-y-2 text-lg font-bold">
              <li><a href="/articles/fridge-water-leak" className="text-orange-700 underline underline-offset-4 hover:text-orange-800">التلاجة بتنقط ميه من جوه: الأسباب والحل</a></li>
              <li><a href="/articles/fridge-not-cooling" className="text-orange-700 underline underline-offset-4 hover:text-orange-800">التلاجة مش بتبرد كويس؟ الأسباب وإمتى تحتاج فني</a></li>
              <li><a href="/articles/washer-not-draining" className="text-orange-700 underline underline-offset-4 hover:text-orange-800">الغسالة مش بتصرف الميه؟ الأسباب وإمتى تحتاج فني</a></li>
            </ul>
          </div>
        </section>

        <section className="bg-slate-900 py-16">
          <div className="container mx-auto max-w-4xl px-4 text-center">
            <h2 className="mb-4 text-3xl font-black text-white">محتاج تحجز فني في الإسكندرية؟</h2>
            <p className="mb-8 text-lg font-bold leading-relaxed text-slate-300">
              قول لنا المنطقة ونوع الجهاز ووصف العطل، وهننسّق أقرب موعد متاح ونأكد الميعاد معاك.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="tel:01278885772" className="inline-flex items-center gap-3 rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">
                <Phone className="h-6 w-6" /> اتصل على 01278885772
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 rounded-2xl bg-green-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-green-700">
                <MessageCircle className="h-6 w-6" /> واتساب 01558625259
              </a>
            </div>
            <nav aria-label="روابط مفيدة" className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-base font-black text-orange-200">
              <a href="/refrigerator-service" className="underline underline-offset-4 hover:text-white">صيانة الثلاجات</a>
              <a href="/washing-machine-service" className="underline underline-offset-4 hover:text-white">صيانة الغسالات</a>
              <a href="/air-conditioner-service" className="underline underline-offset-4 hover:text-white">صيانة التكييفات</a>
              <a href="/service-areas" className="underline underline-offset-4 hover:text-white">مناطق الخدمة</a>
              <a href="/montaza-service" className="underline underline-offset-4 hover:text-white">صيانة في المنتزه</a>
              <a href="/sidi-bishr-service" className="underline underline-offset-4 hover:text-white">صيانة في سيدي بشر</a>
            </nav>
          </div>
        </section>

        <section className="bg-white py-12">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="flex flex-col items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center">
              <ShieldCheck className="h-10 w-10 shrink-0 text-orange-600" />
              <p className="text-base font-bold leading-relaxed text-slate-700">
                Maintenance Guide خدمة صيانة مستقلة، مش تابعة ولا ممثلة رسميًا لأي ماركة. بنستخدم قطع أصلية أو بديلة حسب الحالة، وبنوضح النوع والتكلفة قبل الإصلاح.
              </p>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-center text-base font-bold text-slate-600">
              <MapPin className="h-5 w-5 text-orange-600" /> فروعنا: سان ستيفانو · المندرة ٤٥ بحري · سيدي بشر شارع العاشر من رمضان
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
