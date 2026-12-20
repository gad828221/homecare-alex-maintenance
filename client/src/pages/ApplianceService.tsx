import SEO from "@/components/SEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import { brandAppliancePages } from "./brandApplianceIndex";
import { Button } from "@/components/ui/button";
import { CheckCircle, ChevronDown, Clock, Phone, ShieldCheck, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ApplianceServiceData = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  keywords: string;
  image: string;
  icon: LucideIcon;
  problems: string[];
  details: string;
  faqs: { question: string; answer: string }[];
  content?: {
    heading: string;
    intro: string;
    faultsHeading?: string;
    faults: { title: string; text: string }[];
    checksHeading: string;
    checks: string[];
    checksOutro: string;
    preCheckHeading?: string;
    preCheckIntro?: string;
    preCheck?: string[];
    urgencyHeading?: string;
    urgency?: string[];
    urgencyNote?: string;
    modelsHeading?: string;
    modelsIntro?: string;
    modelsNote?: string;
    visitHeading?: string;
    visitSteps?: string[];
    areasHeading: string;
    areas: string;
  };
};

export const BRANDS_BY_SERVICE: Record<string, { name: string; slug: string }[]> = {
  "refrigerator-service": [
    { name: "LG", slug: "lg-service" }, { name: "سامسونج", slug: "samsung-service" },
    { name: "توشيبا", slug: "toshiba-service" }, { name: "زانوسي", slug: "zanussi-service" },
    { name: "بيكو", slug: "beko-service" }, { name: "وايت ويل", slug: "white-whale-service" },
    { name: "هوفر", slug: "hoover-service" }, { name: "إندسيت", slug: "indesit-service" },
    { name: "أريستون", slug: "ariston-service" }, { name: "شارب", slug: "sharp-service" },
    { name: "فريش", slug: "fresh-service" },
  ],
  "washing-machine-service": [
    { name: "LG", slug: "lg-service" }, { name: "سامسونج", slug: "samsung-service" },
    { name: "توشيبا", slug: "toshiba-service" }, { name: "زانوسي", slug: "zanussi-service" },
    { name: "بيكو", slug: "beko-service" }, { name: "وايت ويل", slug: "white-whale-service" },
    { name: "هوفر", slug: "hoover-service" }, { name: "إندسيت", slug: "indesit-service" },
    { name: "أريستون", slug: "ariston-service" }, { name: "فريش", slug: "fresh-service" },
  ],
  "air-conditioner-service": [
    { name: "LG", slug: "lg-service" }, { name: "سامسونج", slug: "samsung-service" },
    { name: "شارب", slug: "sharp-service" }, { name: "توشيبا", slug: "toshiba-service" },
    { name: "فريش", slug: "fresh-service" }, { name: "يونيون إير", slug: "unionaire-service" },
  ],
  "stove-service": [
    { name: "بيكو", slug: "beko-service" }, { name: "فريش", slug: "fresh-service" },
    { name: "وايت ويل", slug: "white-whale-service" }, { name: "LG", slug: "lg-service" },
    { name: "يونيون إير", slug: "unionaire-service" },
  ],
  "water-heater-service": [
    { name: "أريستون", slug: "ariston-service" }, { name: "فريش", slug: "fresh-service" },
    { name: "وايت ويل", slug: "white-whale-service" }, { name: "بيكو", slug: "beko-service" },
  ],
  "dishwasher-service": [
    { name: "LG", slug: "lg-service" }, { name: "سامسونج", slug: "samsung-service" },
    { name: "بيكو", slug: "beko-service" }, { name: "وايت ويل", slug: "white-whale-service" },
    { name: "أريستون", slug: "ariston-service" }, { name: "إندسيت", slug: "indesit-service" },
    { name: "فريش", slug: "fresh-service" },
  ],
};

export const FAULT_CHIPS: Record<string, string[]> = {
  "refrigerator-service": ["فصلت تبريد", "بدون تبريد تحت", "بتعمل تلج", "بتنزل ميه", "صوت عالي", "الكاوتش", "بتكهرب"],
  "washing-machine-service": ["مش بتسحب الميه", "مش بتصرف الميه", "تسريب ميه", "صوت عالي", "مش بتعصر", "بتقف في نص البرنامج"],
  "air-conditioner-service": ["مش بتبرد", "تسريب ميه", "صوت عالي", "محتاج تنظيف", "محتاج شحن فريون"],
  "stove-service": ["الشعلة ضعيفة", "الإشعال مش شغال", "الفرن مش بيسخن", "الشعلة بتطفي"],
  "water-heater-service": ["مش بتسخن", "تسريب ميه", "بتسخن ببطء", "بتفصل بسرعة"],
  "dishwasher-service": ["مش بتنضف الأطباق", "مش بتصرف الميه", "تسريب ميه", "مش بتسخن الميه"],
};

export const applianceServices: Record<string, ApplianceServiceData> = {
  refrigerator: {
    slug: "refrigerator-service",
    title: "صيانة ثلاجات وديب فريزر بالإسكندرية | فني بيوصل البيت",
    shortTitle: "صيانة الثلاجات",
    description: "فني ثلاجات وديب فريزر في الإسكندرية: فحص ضعف التبريد والفريزر اللي مش بيجمد وتسريب الميه والكاوتش، وشرح السبب والتكلفة قبل الإصلاح.",
    keywords: "صيانة ثلاجات الإسكندرية, فني ثلاجات, تصليح ثلاجة في المنزل, صيانة ديب فريزر, ضعف تبريد الثلاجة, فصلت تبريد, صيانة ثلاجات توشيبا, صيانة ثلاجات سامسونج",
    image: "/images/services/refrigerator-repair-pro.webp",
    icon: Wrench,
    problems: ["الثلاجة فصلت تبريد خالص ومفيش صوت للماتور", "الفريزر بيجمد والكابينة اللي تحت مش بتبرد", "تلج كتير جوه الفريزر وميه بتنزل من تحت", "صوت عالي أو طقطقة مكانش موجود قبل كده"],
    details: "بنبدأ من اللي إنت شايفه: فصلت تبريد، ولا التبريد تحت ضعيف، ولا تلج وميه، ولا صوت. الفحص هو اللي يحدد السبب قبل أي تغيير لقطع غيار.",
    faqs: [
      { question: "الثلاجة فصلت تبريد فجأة، أعمل إيه قبل ما أحجز؟", answer: "اتأكد الأول إن الفيشة في الكهرباء وإن في نور جوه الثلاجة، وإن الترموستات مش على وضع الإيقاف. لو الكهرباء واصلة واللمبة شغالة ومفيش صوت للماتور ومفيش تبريد خالص، سيبها مقفولة وما تفتحهاش كتير واحجز فحص." },
      { question: "الفريزر بيجمد والتبريد تحت ضعيف، ده معناه إن الماتور بايظ؟", answer: "مش بالضرورة. في الثلاجات النوفروست الحالة دي بتيجي كتير من مروحة التبريد أو نظام الديفروست أو بوابة الهوا بين الكابينة والفريزر. الفحص هو اللي يحدد قبل أي كلام عن الماتور." },
      { question: "الثلاجة بتعمل تلج كتير ومش بتنزل ميه، ده طبيعي؟", answer: "في الثلاجات النوفروست ده مش طبيعي. غالبًا في هوا بيدخل من كاوتش مش محكم أو باب مش بيقفل كويس، أو نظام الديفروست مش شغال. ولو سبتها، التلج بيزيد ويأثر على التبريد." },
      { question: "بتنقط ميه على الأرضية، أعمل إيه؟", answer: "متلمسش الفيشة لو إيدك أو الأرضية مبلولة، واقفل الكهرباء من القاطع لو تقدر توصله بأمان، وبعدها امسح الميه. السبب الشائع إن مجرى التصريف مسدود أو الخرطوم مقطوع، والفحص بيحدده." },
      { question: "الثلاجة صوتها عالي ومش بتبرد كويس، لازم أغير الماتور؟", answer: "لا، الصوت لوحده مش دليل على الماتور. ممكن تكون المروحة بتخبط في تلج، أو قواعد الماتور، أو الثلاجة مش مستوية، أو الريلاي. بنقيس ونفحص الأول." },
      { question: "بتكهرب لما ألمسها، ده خطر؟", answer: "أي إحساس بلسعة كهرباء معناه تسريب، وده خطر. متلمسش الثلاجة ولا الفيشة، ومتقفش على أرضية مبلولة، واقفل الكهرباء من القاطع لو تقدر توصله بأمان، وبعدها اطلب فني مختص. ولو حد اتكهرب بجد أو فيه حريق، اتصل بالطوارئ فورًا." },
      { question: "بتصلحوا ديب فريزر وثلاجات العرض؟", answer: "نعم، بنفحص ديب فريزر وثلاجات العرض (الأندر كاونتر) زي الثلاجات المنزلية، وبنقولك السبب والتكلفة قبل الإصلاح." },
      { question: "الفني بيوصل إمتى؟ وفي ضمان على الإصلاح؟", answer: "بنأكد معاك المنطقة والموعد، وبنوصل لبيوت في معظم أحياء الإسكندرية. الإصلاح عليه ضمان 6 شهور، وسنة في حالات، وبنوضحلك تفاصيل الضمان قبل ما نبدأ." },
    ],
    content: {
      heading: "أعطال الثلاجة زي ما بتوصلنا من البيوت",
      intro: "أغلب اللي بيتصل بينا بيوصف العطل بجملة واحدة: «فصلت تبريد»، «الفريزر شغال واللي تحت مش بيبرد»، «بتعمل تلج»، «بتنقط ميه». الجملة دي هي نقطة البداية، ومنها بنرتب الفحص. والثلاجة شغالة 24 ساعة، وفي رطوبة إسكندرية وصيفها الحمل عليها بيزيد، فالعطل الصغير لو استنى بيجر وراه عطل أكبر وخسارة أكل.",
      faultsHeading: "الأعطال الشائعة وسببها",
      faults: [
        { title: "فصلت تبريد خالص", text: "التبريد وقف والكابينة والفريزر دافيين. بنشوف الأول الكهرباء والريلاي والأوفرلود، بعدها الكارتة، وبعدها دورة التبريد لو الشحنة سربت، وأخيرًا الماتور نفسه." },
        { title: "الفريزر بيجمد واللي تحت مش بيبرد", text: "الحالة الأشهر في النوفروست. غالبًا مروحة التبريد واقفة أو الريش لازق فيها تلج، أو نظام الديفروست مش شغال، أو بوابة الهوا بين الكابينة والفريزر مسدودة." },
        { title: "بتعمل تلج كتير", text: "تلج على ظهر الكابينة أو على الباب. السبب بيتوزع بين كاوتش مش محكم أو باب معلق، ونظام ديفروست متعطل، أو رطوبة من أكل مكشوف." },
        { title: "بتنزل ميه", text: "ميه جوه الكابينة أو تحتها. مجرى تصريف الديفروست مسدود أو الخرطوم مقطوع أو حوض الميه مش في مكانه، وأحيانًا الكاوتش بيسرب هوا فبيتكثف ميه." },
        { title: "صوت عالي أو طقطقة", text: "مروحة بتخبط في تلج، أو مروحة الكوندنسر، أو قواعد الماتور، أو الثلاجة مش مستوية على الأرض." },
        { title: "الكاوتش بايظ والباب مش بيقفل", text: "الكاوتش بيفقد مرونته مع الوقت أو بيتقطع، والباب بيهبد من المفصلات. النتيجة هوا داخل، تلج، وتبريد ضعيف." },
      ],
      checksHeading: "الفني بيفحص إيه بالظبط؟",
      checks: ["قياس الجهد والريلاي والأوفرلود قبل أي حكم على الماتور", "دورة التبريد: هل في تسريب زيت أو أثر شحن قديم، والشحنة واصلة ولا لأ", "مروحة الفريزر: بتلف بحرية ولا لازق فيها تلج", "نظام الديفروست: السخان والتايمر والحساس", "بوابة الهوا بين الفريزر والكابينة", "مجرى التصريف والخرطوم وحوض الميه", "الكاوتش والباب والمفصلات", "الكارتة والأكواد اللي بتظهر على الشاشة، ودرجة الحرارة الفعلية بمقياس"],
      checksOutro: "بعد الفحص بنقولك السبب والتكلفة المتوقعة، ومفيش شغل بيبدأ من غير موافقتك.",
      preCheckHeading: "حاجات بسيطة جرّبها قبل ما تحجز",
      preCheckIntro: "في حاجات بتتظبط من غير فني، وممكن تفرق قبل ما تحتاج زيارة:",
      preCheck: ["سيب مسافة تهوية ورا الثلاجة (حوالي 5 إلى 10 سم) وابعدها عن الحرارة المباشرة", "نضف الشبكة اللي ورا الثلاجة من التراب لو تقدر توصلها", "اختبر الباب بورقة: حطها وقفل الباب واسحبها، لو سحبت بسهولة يبقى الكاوتش مش محكم", "اتأكد إن الترموستات على درجة متوسطة مش على أقل تبريد", "متحطش أكل سخن ومتزحمش الفريزر، وسيب مسافة بين الأكل والباب", "لو تلج كتير في ثلاجة مش نوفروست، افصلها واعمل تفريغ يدوي وسيبها يوم"],
      urgencyHeading: "إمتى تحجز فورًا وإمتى ينفع تستنى",
      urgency: ["بتكهرب أو بتلسعك لما تلمسها: متلمسهاش ومتشيلش الفيشة وإنت واقف على أرضية مبلولة، واقفل الكهرباء من القاطع لو تقدر توصله بأمان، وبعدها اطلب فني مختص", "ريحة شياط أو سلك محروق: متلمسهاش، واقفل الكهرباء من القاطع من مكان آمن، وابعد واطلب فني مختص", "الماتور بيسخن جدًا وصوته عالي والتبريد وقف", "الفريزر بدأ يفك تلج والأكل بيسيح", "ميه بتنزل على الأرضية جنب فيشة أو سلك"],
      urgencyNote: "لو الموضوع تبريد ضعيف بس والجهاز شغال، ينفع تستنى يوم وتتابع. لكن لو الأكل بدأ يبوظ أو الصوت زاد، الأحسن فحص بدري.",
      modelsHeading: "ماركات وموديلات بتوصلنا",
      modelsIntro: "أكتر الماركات اللي بتظهر في الحجوزات عندنا ثلاجات توشيبا ويونيون إير وسامسونج وإل جي وكريازي وإيديال وشارب وزنوسي وفريش وبيكو ووايت ويل، وكمان أريستون وهيتاشي وإندسيت وإلكتروستار.",
      modelsNote: "بنفحص النوفروست والعادي، والانفرتر، والبابين، والديب فريزر، وثلاجات العرض، وموديلات قديمة زي توشيبا 16 قدم وكريازي القديمة.",
      visitHeading: "الزيارة بتمشي إزاي؟",
      visitSteps: ["بتحجز البيانات: الاسم والرقم والمنطقة ونوع الجهاز والماركة ووصف العطل", "بنكلمك نأكد المنطقة والموعد", "الفني بيوصل ويشوف الجهاز ويقيس ويحدد السبب", "بيشرحلك السبب والتكلفة المتوقعة، وبتوافق قبل بدء الشغل", "الإصلاح، وبعده ضمان 6 شهور على الإصلاح (سنة في حالات)، وقطع غيار أصلية أو بديلة حسب المتاح"],
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي والبيطاش ومحرم بك والسيوف والمعمورة والعصافرة وجناكليس والإبراهيمية وفيكتوريا ومصطفى كامل وسبورتنج والمندرة ومحطة الرمل.",
    },
  },
  washing: {
    slug: "washing-machine-service",
    title: "صيانة غسالات أوتوماتيك وفوق أوتوماتيك بالإسكندرية",
    shortTitle: "صيانة الغسالات",
    description: "فني غسالات في الإسكندرية: الغسالة مش بتعصر أو مش بتصرف أو بتهتز أو اللوك مش بيفتح، فحص في البيت وشرح السبب والتكلفة قبل الإصلاح.",
    keywords: "صيانة غسالات الإسكندرية, تصليح غسالة أوتوماتيك, فني غسالات, الغسالة مش بتعصر, الغسالة مش بتصرف الميه, عمرة بلي, صيانة غسالات زانوسي, صيانة غسالات فريش",
    image: "/images/services/washing-machine-repair-pro.webp",
    icon: Wrench,
    problems: ["الغسالة مش بتعصر والغسيل بيطلع مبلل", "مش بتصرف الميه أو بتقف في نص البرنامج", "بتترج أو بتهبد وقت العصر وتتحرك من مكانها", "اللوك مش بيفتح أو الباب معلق"],
    details: "الأوتوماتيك والفوق أوتوماتيك أعطالهم مختلفة، والفحص بيبدأ من اللي إنت شايفه: مش بتعصر، مش بتصرف، بتهتز، أو مابتكملش البرنامج.",
    faqs: [
      { question: "الغسالة مش بتعصر والغسيل بيطلع مبلل، السبب إيه؟", answer: "في الأوتوماتيك بيبقى فلتر الطلمبة مسدود أو الطلمبة أو حساس مستوى الميه، وأحيانًا السير حسب الموديل. في الفوق أوتوماتيك بتبقى العصارة نفسها أو الموتور. الفحص بيحدد قبل أي تغيير قطع." },
      { question: "الغسالة بتصرف الميه على طول ومش بتغسل؟", answer: "غالبًا خرطوم الصرف منخفض أو مسدود جزئيًا فالميه بتخرج بالجاذبية بدل ما تفضل في الحلة، أو الطلمبة بتفضل شغالة بسبب حساس. اتأكد إن الخرطوم مش متلوي وإنه مش مسدود، ولو المشكلة مستمرة احجز فحص." },
      { question: "بتعبي ميه وبتقف ومش بتلف، أعمل إيه؟", answer: "بنشوف حساس مستوى الميه أو البريشر، والسير، والموتور، واللوحة. متسيبش الغسالة واقفة بميه جوه فترة طويلة، لأن ده بيأثر على الجوان والبلي." },
      { question: "بتترج وتتحرك من مكانها وقت العصر، ده عيب في الغسالة؟", answer: "مش دايمًا. ابدأ بالتأكد إن الرجول متظبطة على أرض مستوية وإن الحمولة مش متكومة في ناحية واحدة. لو الاهتزاز مستمر، بتبقى المساعدين أو السوست أو البلي محتاجة فحص." },
      { question: "اللوك مش بيفتح والباب معلق، أفتحه بالقوة؟", answer: "لا، متفتحهاش بعنف لأن المقبض والقفل بيتكسروا. سيبها شوية وجرب تاني، ولو لسه مقفول الفحص بيحدد السبب: قفل الباب أو المقبض أو اللوحة." },
      { question: "الغسالة بتكهرب لما ألمسها؟", answer: "أي إحساس بلسعة معناه تسريب، وده خطر. متلمسش الغسالة ولا الفيشة وإنت واقف على أرضية مبلولة، واقفل الكهرباء من القاطع لو تقدر توصله بأمان، وبعدها اطلب فني مختص." },
      { question: "ظهر كود على الشاشة زي LC أو E18 أو F05، أعرف منه العطل؟", answer: "كل ماركة وكل موديل أكواده معناها مختلف، فمش بنخمّن من الكود لوحده. بنشوف الكود مع الموديل ونربطه بالفحص الفعلي للجهاز." },
      { question: "بتصلحوا فوق أوتوماتيك وهاف أوتوماتيك؟", answer: "نعم، بنفحص الأوتوماتيك والفوق أوتوماتيك والهاف، وبنقولك السبب والتكلفة المتوقعة قبل الإصلاح. الإصلاح عليه ضمان 6 شهور (سنة في حالات)." },
    ],
    content: {
      heading: "أعطال الغسالة زي ما بتوصلنا من البيوت",
      intro: "أغلب المكالمات بتبدأ بجملة واحدة: «مش بتعصر»، «بتصرف الميه»، «بتترج جامد»، «اللوك مش بيفتح». والغسالة جهاز فيه ميه وكهرباء وحركة، فالعطل الواحد ممكن يطلع من أكتر من سبب، والفحص هو اللي يفرّق بينهم بدل ما نغيّر قطع على التجربة.",
      faultsHeading: "الأعطال الشائعة وسببها",
      faults: [
        { title: "مش بتعصر والغسيل مبلل", text: "في الأوتوماتيك بنبدأ بفلتر الطلمبة والطلمبة وحساس مستوى الميه، وفي الفوق أوتوماتيك بالعصارة والموتور. لو الغسيل مبلل شوية بس، ساعات المشكلة في الحمولة أو برنامج غلط." },
        { title: "مش بتصرف الميه", text: "فلتر مسدود، أو خرطوم الصرف متلوي أو مسدود، أو الطلمبة. أحيانًا بتصرف ببطء فبتقف في نص البرنامج." },
        { title: "بتعبي ماية ومابتلفش", text: "حساس مستوى الميه أو البريشر، أو السير، أو الموتور، أو اللوحة. وبنشوف كمان هل الحلة بتلف باليد بحرية ولا فيه حاجة عالقة." },
        { title: "بتترج وبتهبد في العصر", text: "رجول مش متظبطة، أو حمولة متكومة، أو المساعدين والسوست، وأحيانًا البلي. الاهتزاز الزيادة بيضر الغسالة والحلة مع الوقت." },
        { title: "صوت جامد في العصر", text: "غالبًا بلي أو رولمان، أو حاجة عالقة بين الحلة والبرميل، أو المساعدين. الصوت المعدني تحديدًا محتاج فحص بدري." },
        { title: "اللوك مش بيفتح أو الباب معلق", text: "قفل الباب أو المقبض أو اللوحة، وساعات الجوان بيمسك الباب. الفتح بالعنف بيكسر المقبض ويزوّد التكلفة." },
      ],
      checksHeading: "الفني بيفحص إيه بالظبط؟",
      checks: ["فلتر الطلمبة وهل فيه وبر أو حاجة عالقة", "خرطوم الصرف وارتفاعه وهل متلوي أو مسدود", "الطلمبة وحساس مستوى الميه", "قفل الباب والجوان والمقبض", "السير والموتور في الموديلات اللي فيها سير", "المساعدين والسوست والرجول ومستوى الغسالة", "البلي بالسمع ولف الحلة باليد", "اللوحة والكود اللي على الشاشة مع موديل الجهاز"],
      checksOutro: "بعد الفحص بنقولك السبب والتكلفة المتوقعة، ومفيش شغل بيبدأ من غير موافقتك.",
      preCheckHeading: "حاجات بسيطة جرّبها قبل ما تحجز",
      preCheckIntro: "في أعطال بتتظبط من غير فني، وجرب الحاجات دي الأول:",
      preCheck: ["نضف فلتر الطلمبة لو متاح في غسالتك (بعد ما تفصل الكهرباء وتفضي الميه)", "اتأكد إن خرطوم الصرف مش متلوي ولا مسدود ولا محشور ورا الغسالة", "ظبّط رجول الغسالة على أرض مستوية، ووزّع الهدوم في الحلة بدل ما تتكوم في ناحية", "اتأكد إن الباب مقفول كويس وإن مفيش هدوم محشورة في الجوان", "متحمّلش الغسالة أكتر من الحمولة المكتوبة، وجرب برنامج قصير قبل ما تحجز", "لو ظهر كود على الشاشة، صوّره أو اكتبه، ده بيساعد الفحص"],
      urgencyHeading: "إمتى تحجز فورًا وإمتى ينفع تستنى",
      urgency: ["بتكهرب أو عملت شورت أو ريحة شياط: متلمسهاش، واقفل الكهرباء من القاطع من مكان آمن، وابعد واطلب فني مختص", "ميه بتنزل على الأرضية قرب فيشة أو سلك: افصل الكهرباء وقفل الميه", "صوت معدني جامد في العصر", "الباب مقفول وفيه ميه جوه من يوم أو أكتر", "بتقف كل مرة في نفس النقطة ومش بتكمل البرنامج"],
      urgencyNote: "لو المشكلة اهتزاز بسيط أو غسيل مبلل شوية، ينفع تجرب الحاجات البسيطة الأول. لكن التسريب والصوت المعدني والأعطال الكهربائية محتاجة فحص بدري.",
      modelsHeading: "ماركات بتوصلنا أكتر من غيرها",
      modelsIntro: "أكتر الغسالات اللي بتظهر في حجوزاتنا زانوسي وفريش وتوشيبا وإل جي ويونيون إير ويونيفرسال وأريستون ووايت بوينت وسامسونج ووايت ويل وشارب وإنديست وبيكو وتورنيدو.",
      modelsNote: "بنفحص الأوتوماتيك والفوق أوتوماتيك والهاف، وماركات تانية بتوصلنا زي باساب ودايو وGMC وAEG وهاير.",
      visitHeading: "الزيارة بتمشي إزاي؟",
      visitSteps: ["بتحجز البيانات: الاسم والرقم والمنطقة ونوع الغسالة والماركة ووصف العطل", "بنكلمك نأكد المنطقة والموعد", "الفني بيوصل ويشوف الجهاز ويقيس ويحدد السبب", "بيشرحلك السبب والتكلفة المتوقعة، وبتوافق قبل بدء الشغل", "الإصلاح، وبعده ضمان 6 شهور على الإصلاح (سنة في حالات)، وقطع غيار أصلية أو بديلة حسب المتاح"],
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي والبيطاش ومحرم بك والسيوف والمعمورة والعصافرة وجناكليس والإبراهيمية وفيكتوريا ومصطفى كامل وسبورتنج والمندرة ومحطة الرمل.",
    },
  },
  airConditioner: {
    slug: "air-conditioner-service",
    title: "صيانة تكييفات بالإسكندرية",
    shortTitle: "صيانة المكيفات",
    description: "احجز فني تكييف بالإسكندرية لتنظيف وإصلاح تكييفات السبليت وفحص ضعف التبريد وتسريب الفريون والأعطال الكهربائية في المنزل.",
    keywords: "صيانة تكييفات الإسكندرية, فني تكييف, شحن فريون بالإسكندرية, تصليح تكييف سبليت, تنظيف تكييف",
    image: "/images/services/ac-repair-pro.webp",
    icon: Wrench,
    problems: ["التكييف لا يبرد جيدًا", "الحاجة إلى تنظيف الوحدة الداخلية", "تسريب مياه من التكييف", "فحص أو شحن الفريون"],
    details: "نفحص الفلاتر والوحدتين الداخلية والخارجية والضغوط والتوصيلات قبل تنفيذ التنظيف أو الإصلاح.",
    faqs: [{ question: "مين بيصلح تكييف في الإسكندرية؟", answer: "Maintenance Guide خدمة صيانة أجهزة منزلية مستقلة في الإسكندرية، وبتعمل صيانة تكييفات سبليت بزيارة منزلية في كل مناطق المحافظة والساحل الشمالي. الطلبات بتتستقبل ٢٤ ساعة على 01278885772." }, { question: "التكييف مش بيبرّد — أعمل إيه؟", answer: "نضّف فلتر الوحدة الداخلية الأول، واتأكد إن الوحدة الخارجية شغالة وإن درجة التكييف مناسبة. لو التبريد لسه ضعيف، الفحص بيحدد السبب: نقص فريون أو تسريب أو مشكلة في الوحدة نفسها." }, { question: "التكييف بيسرّب ميه من الوحدة الداخلية؟", answer: "السبب الغالب انسداد خرطوم الصرف أو تراكم الأتربة في الحوض. لو التسريب مستمر، احجز فحص قبل ما الميه تأثر على الحيطة أو السقف." }, { question: "إمتى أحتاج شحن فريون؟", answer: "الشحن مش صيانة دورية. بنفحص الأول سبب ضعف التبريد ونتأكد إن مفيش تسريب، وبعدها نوضح هل الحالة محتاجة شحن فعلًا ولا المشكلة في حاجة تانية." }, { question: "كل قد إيه أنضّف التكييف؟", answer: "في الاستخدام العادي، نضّف الفلاتر كل شهر أو شهرين، وتنظيف أعمق للوحدة الداخلية قبل الصيف. لو المكان فيه أتربة أو الاستخدام يومي طويل، الفترة بتقصر." }, { question: "التكييف بيعمل صوت عالي أو بيفصل لوحده؟", answer: "الصوت ممكن يكون من الفلاتر أو مروحة الوحدة الداخلية أو تثبيت الوحدة، والفصل المتكرر ممكن يكون من حساس أو ضغوط أو كهرباء. الفحص بيحدد السبب قبل أي إصلاح." }, { question: "بتصلحوا تكييفات ماركات إيه؟", answer: "بنفحص معظم الماركات المتداولة في السوق المصري. Maintenance Guide خدمة مستقلة، ومش وكيل رسمي ولا مركز معتمد لأي ماركة." }, { question: "فيه ضمان على صيانة التكييف؟", answer: "أيوه، مع كل إصلاح بتاخد شهادة ضمان رقمية، والمدة بتتحدد لكل حالة — ٦ شهور أو سنة — وبتتكتب على الشهادة بتاريخ البداية والانتهاء." }],
    content: {
      heading: "إزاي نتعامل مع أعطال التكييف في البيوت",
      intro: "التكييف بيشتغل على دورة تبريد مقفولة وكهرباء وتهوية، فمعظم الأعطال بتبدأ بضعف تبريد أو ميه أو صوت. بنفحص الأول، وبعدها بنقولك الإصلاح المطلوب قبل ما نبدأ.",
      faults: [
        { title: "مش بيبرّد كويس", text: "أشهر سبب فلتر مسدود أو وحدة خارجية مش شغالة، وساعات نقص فريون أو تسريب." },
        { title: "ميه بتسيل من الوحدة الداخلية", text: "خرطوم صرف مسدود أو حوض متسخ، وبنحدد السبب بالفحص." },
        { title: "صوت عالي أو رجّة", text: "تثبيت الوحدة أو المروحة أو الفلاتر، حسب الحالة." },
        { title: "بيفصل أو مش بيشتغل خالص", text: "مشكلة في الكهرباء أو الحساسات أو الضغوط، وبتتحدد بالفحص." },
        { title: "ريحة غير محبوبة مع الهوا", text: "تراكم أتربة أو نمو على الكويل، وبيحتاج تنظيف عميق." },
      ],
      checksHeading: "الفني بيفحص إيه في الزيارة؟",
      checks: ["الفلاتر والوحدة الداخلية", "الوحدة الخارجية وتثبيتها", "ضغوط الفريون وهل فيه تسريب", "خرطوم الصرف والحوض", "الكهرباء والتوصيلات والحساسات", "درجة التبريد بعد التنظيف"],
      checksOutro: "بعد الفحص بنشرحلك سبب العطل والتكلفة المتوقعة، وبتوافق قبل ما نبدأ الإصلاح.",
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي ومحطة الرمل وغيرها، وبنغطي الساحل الشمالي كمان. لو منطقتك مش مذكورة كلمنا ونتأكد.",
    },
  },
  stove: {
    slug: "stove-service",
    title: "صيانة بوتاجازات وأفران بالإسكندرية",
    shortTitle: "صيانة الأفران والبوتاجازات",
    description: "احجز فني بوتاجازات وأفران بالإسكندرية لفحص ضعف اللهب والإشعال وأعطال الفرن والميكروويف مع إجراءات أمان واضحة.",
    keywords: "صيانة بوتاجازات الإسكندرية, تصليح بوتاجاز في المنزل, فني أفران, صيانة فرن كهربائي, إصلاح إشعال البوتاجاز",
    image: "/images/services/stove-repair-pro.webp",
    icon: Wrench,
    problems: ["ضعف اللهب أو عدم ثباته", "الإشعال لا يعمل", "الفرن لا يسخن بدرجة كافية", "الشعلة بتطفي لوحدها"],
    details: "نفحص الإشعال والصمامات ومكونات التسخين والتوصيلات مع توضيح العطل قبل الإصلاح.",
    faqs: [{ question: "مين بيصلح بوتاجاز في الإسكندرية؟", answer: "Maintenance Guide خدمة صيانة أجهزة منزلية مستقلة في الإسكندرية، وبتعمل صيانة بوتاجازات وأفران بزيارة منزلية في كل مناطق المحافظة والساحل الشمالي. الطلبات بتتستقبل ٢٤ ساعة على 01278885772." }, { question: "البوتاجاز مش بيشتعل — إيه السبب؟", answer: "لو الإشعال مش شغال، ابدأ بالشمعات والبطارية لو البوتاجاز بيشتغل ببطارية، واتأكد إن رأس الشعلة نضيف وجاف. لو لسه مش بيشتعل، الفحص بيحدد السبب قبل أي إصلاح." }, { question: "اللهب ضعيف أو لونه أصفر؟", answer: "اللهب الأصفر أو الضعيف غالبًا خلل في تنظيم الهوا والغاز أو انسداد في رأس الشعلة. بنفحص الرأس والفوّهات والصمام قبل أي تدخل." }, { question: "شميت ريحة غاز — أعمل إيه؟", answer: "ريحة الغاز حالة طوارئ مش حالة صيانة. اقفل محبس الغاز فورًا، وافتح الشبابيك والأبواب، ومتلمسش أي مفتاح كهرباء ولا تشغّل ولاعة، واخرج من المكان واتصل بطوارئ الغاز على 129. متستناش فني صيانة في الحالة دي. وبعد ما الطوارئ تتعامل مع التسريب، لو الجهاز محتاج إصلاح بنيجي نفحصه." }, { question: "الفرن مش بيسخن كويس؟", answer: "ممكن يكون الترموستات أو الشعلة أو التوصيلات، وبنحدد السبب بالفحص قبل الإصلاح." }, { question: "بتصلحوا أفران كهرباء وغاز؟", answer: "أيوه، بنفحص البوتاجازات والأفران الغاز والكهرباء. Maintenance Guide خدمة مستقلة، ومش وكيل رسمي ولا مركز معتمد لأي ماركة." }, { question: "فيه ضمان على صيانة البوتاجاز؟", answer: "أيوه، مع كل إصلاح بتاخد شهادة ضمان رقمية، والمدة بتتحدد لكل حالة — ٦ شهور أو سنة — وبتتكتب على الشهادة بتاريخ البداية والانتهاء." }],
    content: {
      heading: "إزاي نتعامل مع أعطال البوتاجاز والفرن",
      intro: "البوتاجاز فيه غاز وكهرباء، فأي شغل فيه لازم يبدأ بالفحص وإجراءات الأمان. بنحدد العطل الأول، وبنشرح الإصلاح المطلوب قبل التنفيذ.",
      faults: [
        { title: "الإشعال مش شغال", text: "الشمعات أو البطارية أو رأس الشعلة، وبنحدده بالفحص." },
        { title: "اللهب ضعيف أو أصفر", text: "تنظيم الهوا والغاز أو انسداد في فوّهات الشعلة." },
        { title: "الفرن مش بيسخن كفاية", text: "الترموستات أو الشعلة أو التوصيلات، حسب نوع الفرن." },
        { title: "ريحة غاز", text: "دي حالة طوارئ مش صيانة: اقفل المحبس، وافتح الشبابيك، واخرج من المكان، واتصل بطوارئ الغاز على 129، ومتلمسش مفاتيح الكهرباء. الإصلاح بيبدأ بعد ما التسريب يتعالج." },
        { title: "الشعلة بتطفي لوحدها", text: "ممكن الثرموكوبل أو الصمام أو تنظيم الهوا." },
      ],
      checksHeading: "الفني بيفحص إيه في الزيارة؟",
      checks: ["الشمعات والإشعال", "رؤوس الشعلات والفوّهات", "الصمامات والتوصيلات", "الترموستات والفرن", "التوصيلات الكهربائية", "اختبار الأمان بعد الإصلاح"],
      checksOutro: "بعد الفحص بنشرحلك سبب العطل والتكلفة المتوقعة، وبتوافق قبل ما نبدأ الإصلاح.",
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي ومحطة الرمل وغيرها، وبنغطي الساحل الشمالي كمان. لو منطقتك مش مذكورة كلمنا ونتأكد.",
    },
  },
  waterHeater: {
    slug: "water-heater-service",
    title: "صيانة سخانات بالإسكندرية",
    shortTitle: "صيانة السخانات",
    description: "احجز فني سخانات بالإسكندرية لفحص السخان الكهربائي أو الغاز ومشكلة عدم التسخين وتسريب المياه والثرموستات في المنزل.",
    keywords: "صيانة سخانات الإسكندرية, فني سخانات, تصليح سخان في المنزل, السخان لا يسخن, صيانة سخان كهرباء",
    image: "/images/services/stove-repair-pro.webp",
    icon: Wrench,
    problems: ["السخان لا يسخن المياه", "المياه تسخن ببطء", "تسريب مياه من السخان", "فحص الثرموستات والتوصيلات"],
    details: "نراجع عناصر التسخين والثرموستات والصمام والتوصيلات، ونوضح الخيارات المناسبة للإصلاح.",
    faqs: [{ question: "هل تصلحون السخان الكهربائي والغاز؟", answer: "نعم، نحدد نوع السخان والعطل ونرسل الفني المناسب للفحص." }, { question: "ما سبب ضعف تسخين المياه؟", answer: "قد يكون السبب عنصر التسخين أو الثرموستات أو التوصيلات، ويتم تحديده بالفحص." }],
  },
  dishwasher: {
    slug: "dishwasher-service",
    title: "صيانة غسالات أطباق بالإسكندرية",
    shortTitle: "صيانة غسالات الأطباق",
    description: "احجز فني غسالات أطباق بالإسكندرية لإصلاح أعطال الغسيل والصرف والتسخين في المنزل. فحص واضح وتأكيد للتكلفة قبل الإصلاح.",
    keywords: "صيانة غسالات أطباق الإسكندرية, فني غسالة أطباق, تصليح غسالة أطباق في المنزل, غسالة الأطباق لا تصرف, صيانة غسالة صحون",
    image: "/images/redesign/dishwasher.webp",
    icon: Wrench,
    problems: ["الغسالة مش بتنضف الأطباق كويس", "الغسالة مش بتصرف الميه", "تسريب ميه من الغسالة", "الغسالة مش بتسخن الميه أو مش بتكمل البرنامج"],
    details: "نفحص طلمبة الصرف والسخان والحساسات والرشاشات واللوحة حسب نوع الغسالة والماركة، ونوضح سبب العطل والتكلفة قبل الإصلاح.",
    faqs: [{ question: "هل تصلحون كل ماركات غسالات الأطباق؟", answer: "بنفحص معظم الماركات الموجودة في السوق المصري، وبنوضح سبب العطل وإمكانية الإصلاح قبل ما نبدأ." }, { question: "هل يصل الفني إلى المنزل؟", answer: "نعم، بنحدد الموعد وبيوصل الفني للعنوان داخل الإسكندرية." }],
  },
};

export default function ApplianceService({ service }: { service: ApplianceServiceData }) {
  const Icon = service.icon;
  const brandLinks = [
    ...(BRANDS_BY_SERVICE[service.slug] ?? []),
    ...brandAppliancePages
      .filter((page) => page.applianceSlug === service.slug)
      .map((page) => ({ name: `${page.appliance} ${page.brand}`, slug: page.slug })),
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.shortTitle + " بالإسكندرية",
    serviceType: "Appliance Repair Service",
    provider: { "@id": "https://www.maintenanceguide.life/#business" },
    areaServed: { "@type": "City", name: "Alexandria" },
    description: service.description,
    url: `https://www.maintenanceguide.life/${service.slug}`,
  };
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: service.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) };
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://www.maintenanceguide.life/" }, { "@type": "ListItem", position: 2, name: service.shortTitle, item: `https://www.maintenanceguide.life/${service.slug}` }] };

  return (
    <div className="min-h-screen flex flex-col bg-white" dir="rtl">
      <SEO title={service.title} description={service.description} keywords={service.keywords} />
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      <Header />
      <main>
        <section className="relative overflow-hidden bg-slate-900 py-20 lg:py-28">
          <div className="absolute inset-0"><img src={service.image} alt={service.shortTitle + " بالإسكندرية"} className="h-full w-full object-cover object-[50%_20%] opacity-35" loading="eager" /><div className="absolute inset-0 bg-gradient-to-l from-slate-950 via-slate-900/75 to-transparent" /></div>
          <div className="container relative z-10 mx-auto px-4">
            <div className="max-w-3xl text-right">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/20 px-4 py-2 text-sm font-black text-orange-200"><Icon className="h-5 w-5" /> خدمة منزلية داخل الإسكندرية</div>
              <h1 className="mb-7 text-4xl font-black leading-tight text-white md:text-6xl">{service.shortTitle}<br /><span className="text-orange-500">بفني يصل إلى منزلك</span></h1>
              <p className="mb-8 max-w-2xl text-lg font-bold leading-relaxed text-slate-200 md:text-2xl">{service.description}</p>
              <div className="flex flex-wrap gap-4"><a href="#booking" className="inline-flex items-center justify-center rounded-2xl bg-orange-600 px-8 py-5 text-lg font-black text-white shadow-xl hover:bg-orange-700">احجز فني الآن</a><a href="tel:01278885772" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/20 bg-white/10 px-8 py-5 text-lg font-black text-white hover:bg-white/20"><Phone className="h-5 w-5" /> اتصل الآن</a></div>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-black text-orange-100 md:text-base"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 shrink-0 text-orange-400" /> ضمان 6 شهور على الإصلاح (سنة في حالات)</span><span className="inline-flex items-center gap-2"><Wrench className="h-5 w-5 shrink-0 text-orange-400" /> قطع غيار أصلية أو بديلة</span></div>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-20"><div className="container mx-auto px-4"><div className="mx-auto mb-14 max-w-3xl text-center"><h2 className="mb-5 text-4xl font-black text-slate-900">أعطال {service.shortTitle.replace("صيانة ", "")} التي نعالجها</h2><p className="text-lg font-bold leading-relaxed text-slate-600">{service.details}</p></div><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{service.problems.map((problem) => <div key={problem} className="flex h-full flex-col items-start gap-3 rounded-3xl bg-white p-6 text-right shadow-lg shadow-slate-200/50"><CheckCircle className="h-8 w-8 shrink-0 text-orange-600" /><h3 className="text-lg font-black leading-relaxed text-slate-900">{problem}</h3></div>)}</div></div></section>

        {service.content && (
          <section className="bg-white py-16" aria-labelledby="service-content-heading">
            <div className="container mx-auto max-w-4xl px-4 text-right">
              <h2 id="service-content-heading" className="mb-5 text-3xl font-black text-slate-900">{service.content.heading}</h2>
              <p className="mb-8 text-lg font-bold leading-relaxed text-slate-600">{service.content.intro}</p>
              {service.content.faultsHeading && <h2 className="mb-5 text-3xl font-black text-slate-900">{service.content.faultsHeading}</h2>}
              <ul className="mb-10 grid gap-4 md:grid-cols-2">
                {service.content.faults.map((fault) => <li key={fault.title} className="rounded-2xl bg-slate-50 p-5"><h3 className="mb-2 text-lg font-black text-slate-900">{fault.title}</h3><p className="font-bold leading-relaxed text-slate-600">{fault.text}</p></li>)}
              </ul>
              {service.content.modelsHeading && (
                <div className="mb-10 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <h2 className="mb-3 text-2xl font-black text-slate-900">{service.content.modelsHeading}</h2>
                  {service.content.modelsIntro && <p className="mb-3 text-lg font-bold leading-relaxed text-slate-600">{service.content.modelsIntro}</p>}
                  {service.content.modelsNote && <p className="font-bold leading-relaxed text-slate-600">{service.content.modelsNote}</p>}
                </div>
              )}
              <h2 className="mb-4 text-3xl font-black text-slate-900">{service.content.checksHeading}</h2>
              <ul className="mb-4 space-y-3">
                {service.content.checks.map((check) => <li key={check} className="flex items-start gap-3 font-bold leading-relaxed text-slate-700"><CheckCircle className="mt-1 h-5 w-5 shrink-0 text-orange-600" />{check}</li>)}
              </ul>
              <p className="mb-10 text-lg font-bold leading-relaxed text-slate-600">{service.content.checksOutro}</p>
              {service.content.preCheck && service.content.preCheck.length > 0 && (
                <div className="mb-10 rounded-3xl bg-slate-50 p-6">
                  <h2 className="mb-3 text-2xl font-black text-slate-900">{service.content.preCheckHeading}</h2>
                  {service.content.preCheckIntro && <p className="mb-4 font-bold leading-relaxed text-slate-600">{service.content.preCheckIntro}</p>}
                  <ul className="space-y-2">
                    {service.content.preCheck.map((item) => <li key={item} className="flex items-start gap-3 font-bold leading-relaxed text-slate-700"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />{item}</li>)}
                  </ul>
                </div>
              )}
              {service.content.urgency && service.content.urgency.length > 0 && (
                <div className="mb-10 rounded-3xl border border-orange-200 bg-orange-50 p-6">
                  <h2 className="mb-3 text-2xl font-black text-slate-900">{service.content.urgencyHeading}</h2>
                  <ul className="space-y-2">
                    {service.content.urgency.map((item) => <li key={item} className="flex items-start gap-3 font-bold leading-relaxed text-slate-800"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />{item}</li>)}
                  </ul>
                  {service.content.urgencyNote && <p className="mt-4 font-bold leading-relaxed text-slate-700">{service.content.urgencyNote}</p>}
                </div>
              )}
              {service.content.visitSteps && service.content.visitSteps.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-2xl font-black text-slate-900">{service.content.visitHeading}</h2>
                  <ol className="space-y-3">
                    {service.content.visitSteps.map((step, index) => <li key={step} className="flex items-start gap-3 font-bold leading-relaxed text-slate-700"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-black text-white" aria-hidden="true">{index + 1}</span>{step}</li>)}
                  </ol>
                </div>
              )}
              <h2 className="mb-4 text-3xl font-black text-slate-900">{service.content.areasHeading}</h2>
              <p className="text-lg font-bold leading-relaxed text-slate-600">{service.content.areas} صفحات المناطق: <a href="/montaza-service" className="font-black text-orange-700 underline underline-offset-4">صيانة في المنتزه</a> و<a href="/sidi-bishr-service" className="font-black text-orange-700 underline underline-offset-4">صيانة في سيدي بشر</a>، وكل المناطق في <a href="/service-areas" className="font-black text-orange-700 underline underline-offset-4">صفحة مناطق الخدمة</a>.</p>
            </div>
          </section>
        )}

        <section className="bg-white py-20"><div className="container mx-auto px-4"><div className="grid gap-8 md:grid-cols-3"><div className="rounded-3xl border border-slate-100 p-8 text-center shadow-lg"><Clock className="mx-auto mb-4 h-10 w-10 text-orange-600" /><h3 className="mb-2 text-xl font-black">حجز سريع</h3><p className="font-bold text-slate-600">نراجع بياناتك ونتواصل لتأكيد الموعد.</p></div><div className="rounded-3xl border border-slate-100 p-8 text-center shadow-lg"><ShieldCheck className="mx-auto mb-4 h-10 w-10 text-orange-600" /><h3 className="mb-2 text-xl font-black">ضمان على الخدمة</h3><p className="font-bold text-slate-600">نوضح تفاصيل الضمان قبل بدء الإصلاح.</p></div><div className="rounded-3xl border border-slate-100 p-8 text-center shadow-lg"><Wrench className="mx-auto mb-4 h-10 w-10 text-orange-600" /><h3 className="mb-2 text-xl font-black">فني متخصص</h3><p className="font-bold text-slate-600">فحص مناسب لنوع الجهاز والعطل والماركة.</p></div></div></div></section>
        <section className="bg-slate-50 py-16"><div className="container mx-auto px-4"><div className="mx-auto max-w-3xl"><h2 className="mb-8 text-center text-3xl font-black text-slate-900">أسئلة شائعة عن {service.shortTitle}</h2><div className="space-y-4">{service.faqs.map((faq) => <details key={faq.question} className="group rounded-2xl bg-white p-5 shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-black text-slate-900 [&::-webkit-details-marker]:hidden"><span>{faq.question}</span><ChevronDown className="h-5 w-5 shrink-0 text-orange-600 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" /></summary><p className="mt-3 leading-8 font-bold text-slate-600">{faq.answer}</p></details>)}</div></div></div></section>

        <section className="bg-white py-16" aria-labelledby="related-services-heading">
          <div className="container mx-auto px-4">
            <h2 id="related-services-heading" className="mb-8 text-center text-3xl font-black text-slate-900">خدمات ذات صلة</h2>
            <p className="mb-8 text-center text-lg font-bold leading-relaxed text-slate-600">للتعرف على مناطق الزيارة، راجع <a href="/service-areas" className="font-black text-orange-700 underline underline-offset-4 hover:text-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">مناطق خدمة الصيانة في الإسكندرية</a>.</p>
            {service.slug === "refrigerator-service" && (
              <p className="mb-8 text-center text-lg font-bold leading-relaxed text-slate-600">قبل الاتصال بالفني، اقرأ <a href="/articles/fridge-not-cooling" className="font-black text-orange-700 underline underline-offset-4 hover:text-orange-800">دليل: التلاجة مش بتبرد كويس؟ الأسباب وإمتى تحتاج فني</a>.</p>
            )}
            {service.slug === "refrigerator-service" && (
              <p className="mb-8 text-center text-lg font-bold leading-relaxed text-slate-600">وكمان اقرأ <a href="/articles/fridge-water-leak" className="font-black text-orange-700 underline underline-offset-4 hover:text-orange-800">دليل: التلاجة بتنقط ميه من جوه؟ الأسباب والحل</a>.</p>
            )}
            {service.slug === "washing-machine-service" && (
              <p className="mb-8 text-center text-lg font-bold leading-relaxed text-slate-600">قبل الاتصال بالفني، اقرأ <a href="/articles/washer-not-draining" className="font-black text-orange-700 underline underline-offset-4 hover:text-orange-800">دليل: الغسالة مش بتصرف الميه؟ الأسباب وإمتى تحتاج فني</a>.</p>
            )}
            {brandLinks.length > 0 && (
              <div className="mb-10 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="mb-4 text-center text-xl font-black text-slate-900">ماركات {service.shortTitle.replace("صيانة ", "")} اللي بنشتغل عليها</h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {brandLinks.map((brand) => <a key={brand.slug} href={`/${brand.slug}`} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-800 transition-colors hover:border-orange-500 hover:text-orange-600">{brand.name}</a>)}
                </div>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Object.values(applianceServices).filter((related) => related.slug !== service.slug).map((related) => (
                <a key={related.slug} href={`/${related.slug}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-lg font-black text-slate-900 transition-colors hover:border-orange-500 hover:text-orange-600">
                  {related.shortTitle}
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="booking" className="bg-slate-50 py-16 scroll-mt-24 md:py-20"><div className="container mx-auto px-4"><h2 className="mb-4 text-center text-3xl font-black text-slate-900 md:mb-5 md:text-4xl">احجز {service.shortTitle} الآن</h2><p className="mx-auto mb-7 max-w-2xl text-center font-bold leading-relaxed text-slate-600 md:mb-8">أرسل بياناتك وسنتواصل معك لتأكيد المنطقة والموعد والتفاصيل قبل بدء الإصلاح.</p><div className="mx-auto max-w-2xl rounded-3xl bg-white p-2 shadow-2xl"><BookingForm defaultService={service.shortTitle} faultOptions={FAULT_CHIPS[service.slug]} /></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
