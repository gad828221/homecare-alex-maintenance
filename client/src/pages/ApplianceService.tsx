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
    faults: { title: string; text: string }[];
    checksHeading: string;
    checks: string[];
    checksOutro: string;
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
  "refrigerator-service": ["مش بتبرد", "تسريب ميه", "صوت عالي", "الديب فريزر مش بيجمد", "مش بتفصل"],
  "washing-machine-service": ["مش بتسحب الميه", "مش بتصرف الميه", "تسريب ميه", "صوت عالي", "مش بتعصر", "بتقف في نص البرنامج"],
  "air-conditioner-service": ["مش بتبرد", "تسريب ميه", "صوت عالي", "محتاج تنظيف", "محتاج شحن فريون"],
  "stove-service": ["الشعلة ضعيفة", "الإشعال مش شغال", "الفرن مش بيسخن", "ريحة غاز"],
  "water-heater-service": ["مش بتسخن", "تسريب ميه", "بتسخن ببطء", "بتفصل بسرعة"],
  "dishwasher-service": ["مش بتنضف الأطباق", "مش بتصرف الميه", "تسريب ميه", "مش بتسخن الميه"],
};

export const applianceServices: Record<string, ApplianceServiceData> = {
  refrigerator: {
    slug: "refrigerator-service",
    title: "فني صيانة ثلاجات بالإسكندرية | وصول سريع",
    shortTitle: "صيانة الثلاجات",
    description: "احجز فني ثلاجات بالإسكندرية لإصلاح ضعف التبريد وتسريب الميه والديب فريزر في بيتك. فحص واضح وتكلفة معروفة قبل الإصلاح.",
    keywords: "صيانة ثلاجات الإسكندرية, فني ثلاجات, تصليح ثلاجة في المنزل, صيانة ديب فريزر, ضعف تبريد الثلاجة",
    image: "/images/services/refrigerator-repair-pro.webp",
    icon: Wrench,
    problems: ["الثلاجة لا تبرد أو التبريد ضعيف", "تسريب مياه أو تراكم ثلج", "الثلاجة تصدر صوتًا مرتفعًا", "الديب فريزر لا يجمد بشكل جيد"],
    details: "نفحص دورة التبريد والثرموستات والمروحة والضاغط ونحدد سبب العطل قبل اعتماد الإصلاح.",
    faqs: [{ question: "هل يصل فني الثلاجات إلى المنزل؟", answer: "نعم، نحدد الموعد والمنطقة ثم يصل الفني إلى منزلك داخل الإسكندرية لفحص العطل." }, { question: "هل أعرف التكلفة قبل الإصلاح؟", answer: "يتم شرح سبب العطل والتكلفة المتوقعة قبل بدء الإصلاح." }, { question: "الثلاجة شغالة بس مش بتبرد، هل لازم فني؟", answer: "ابدأ بالتأكد من الثرموستات وإن الباب بيقفل كويس وإن في مسافة تهوية ورا الثلاجة. لو ده كله تمام والتبريد لسه ضعيف، يبقى الأفضل تحجز فحص عشان العطل مايكبرش." }, { question: "ينفع أستنى لو الثلاجة بتعمل ميه تحتها؟", answer: "الأفضل متستناش كتير. الميه غالبًا من مجرى تصريف الديفروست، وممكن تتلف الأرضية وتأثر على التبريد. احجز فحص وهنوضحلك السبب." }, { question: "الفريزر بيعمل تلج كتير، ده طبيعي؟", answer: "التلج الظاهر على حيطان الفريزر في الثلاجات النوفروست مش طبيعي، وغالبًا سببه الديفروست أو الباب مش بيقفل محكم. الفني بيفحص السبب قبل أي إصلاح." }],
    content: {
      heading: "إزاي نتعامل مع أعطال الثلاجة في البيوت",
      intro: "الثلاجة شغالة 24 ساعة، وفي صيف الإسكندرية والرطوبة العالية بيزيد الحمل عليها. لو لاحظت إن التبريد ضعف أو ظهر صوت جديد أو ميه تحتها، الأحسن تفحصها بدري قبل ما العطل يكبر ويضيع الأكل.",
      faults: [
        { title: "ضعف التبريد", text: "سببه ممكن يكون الثرموستات أو مروحة الفريزر أو كاوتشة الباب أو تراب على الكويلات، وأحيانًا الضاغط أو دائرة التبريد." },
        { title: "تلج متجمع في الفريزر", text: "غالبًا مشكلة في نظام الديفروست، أو الباب مش بيقفل محكم." },
        { title: "ميه تحت الثلاجة", text: "ممكن مجرى تصريف الديفروست يكون مسدود فالميه ترجع جوه الثلاجة أو تنزل تحتها." },
        { title: "صوت عالي أو طقطقة", text: "المروحة ممكن تكون لاقية تلج أو الضاغط بيحاول يشتغل ويفصل." },
        { title: "الديب فريزر مش بيجمد", text: "بنفحص الثرموستات ومستوى التبريد وحالة الباب والتهوية." },
      ],
      checksHeading: "الفني بيفحص إيه في الزيارة؟",
      checks: ["حالة الباب والكاوتشة وهل بيقفل محكم", "الثرموستات ودرجة الحرارة جوه الثلاجة والفريزر", "مروحة التبريد وهل بتلف بحرية", "الكويلات والتهوية ورا الثلاجة", "مجرى التصريف ونظام الديفروست", "الضاغط وصوت التشغيل"],
      checksOutro: "بعد الفحص بنشرحلك سبب العطل والتكلفة المتوقعة، وبتوافق قبل ما نبدأ الإصلاح.",
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي ومحطة الرمل وغيرها. لو منطقتك مش مذكورة كلمنا ونتأكد.",
    },
  },
  washing: {
    slug: "washing-machine-service",
    title: "فني صيانة غسالات بالإسكندرية | حجز سريع",
    shortTitle: "صيانة الغسالات",
    description: "احجز فني غسالات بالإسكندرية لإصلاح الغسالة الأوتوماتيك وفوق الأوتوماتيك في بيتك. فحص العطل وتكلفة معروفة قبل الإصلاح.",
    keywords: "صيانة غسالات الإسكندرية, تصليح غسالات في المنزل, فني غسالات, صيانة غسالة أوتوماتيك, إصلاح غسالة لا تعصر",
    image: "/images/services/washing-machine-repair-pro.webp",
    icon: Wrench,
    problems: ["الغسالة لا تعمل أو لا تسحب المياه", "الغسالة لا تعصر أو تهتز", "تسريب مياه من الغسالة", "الغسالة تصدر صوتًا غير طبيعي"],
    details: "نراجع دورة التشغيل والطلمبة والحساسات والسير واللوحة حسب نوع الغسالة والماركة.",
    faqs: [{ question: "هل تصلحون الغسالات الأوتوماتيك؟", answer: "نعم، نفحص الغسالات الأوتوماتيك وفوق الأوتوماتيك ونحدد سبب العطل قبل الإصلاح." }, { question: "هل يمكن حجز موعد مناسب؟", answer: "نراجع بياناتك ونتواصل معك لتأكيد المنطقة والموعد المناسب للزيارة." }, { question: "الغسالة بتفصل في نص البرنامج، إيه السبب؟", answer: "ممكن يكون السبب مشكلة في سحب الميه أو الصرف أو قفل الباب أو الحساسات أو اللوحة. الفني بيحدد السبب بالفحص قبل الإصلاح." }, { question: "الغسالة بتهتز جامد وقت العصر، أعمل إيه؟", answer: "اتأكد إن الغسالة على أرض مستوية وإن الحمولة متوزعة. لو الاهتزاز مستمر، ممكن تكون الرجول أو المساعدات أو الرولمان محتاجة فحص." }, { question: "الغسالة بتسرب ميه، أوقفها؟", answer: "أوقف الغسالة وافصل الكهرباء وأقفل المحبس، وبعدها احجز فحص. التسريب ممكن يكون من الخراطيم أو الطلمبة أو جوان الباب." }],
    content: {
      heading: "إزاي نتعامل مع أعطال الغسالة في البيوت",
      intro: "الغسالة بتشتغل بالميه والكهرباء والحركة، فأعطالها بتختلف من غسالة لغسالة. اللي بنعمله إننا نحدد العطل بالفحص الأول، وبعدها نشرحلك الإصلاح المطلوب قبل ما نبدأ.",
      faults: [
        { title: "مش بتسحب أو مش بتصرف الميه", text: "غالبًا فلتر الطلمبة أو خرطوم الصرف أو الطلمبة نفسها." },
        { title: "مش بتعصر أو بتهتز", text: "ممكن السير أو الموتور أو الحمولة غير متوازنة، حسب نوع الغسالة." },
        { title: "تسريب ميه", text: "من الخراطيم أو جوان الباب أو الطلمبة، وبنحدد مكان التسريب بالفحص." },
        { title: "صوت غير طبيعي", text: "الرولمان أو حاجة عالقة في الطبلة أو رجول الغسالة." },
        { title: "بتقف في نص البرنامج", text: "ممكن حساس مستوى الميه أو قفل الباب أو اللوحة." },
      ],
      checksHeading: "الفني بيفحص إيه في الزيارة؟",
      checks: ["فلتر الطلمبة وخرطوم الصرف", "الطلمبة وحساس مستوى الميه", "قفل الباب والجوان", "السير والموتور في الغسالات اللي فيها سير", "لوحة التحكم ورسائل الخطأ", "الرجول وتوازن الغسالة"],
      checksOutro: "بعد الفحص بنشرحلك سبب العطل والتكلفة المتوقعة، وبتوافق قبل ما نبدأ الإصلاح.",
      areasHeading: "المناطق اللي بنزورها",
      areas: "بنوصل لبيوت في سموحة وسيدي جابر وسيدي بشر ولوران وسان ستيفانو والمنتزه والعجمي ومحطة الرمل وغيرها. لو منطقتك مش مذكورة كلمنا ونتأكد.",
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
    description: "احجز فني بوتاجازات وأفران بالإسكندرية لفحص ضعف اللهب والإشعال وتسريب الغاز وأعطال الفرن والميكروويف مع إجراءات أمان واضحة.",
    keywords: "صيانة بوتاجازات الإسكندرية, تصليح بوتاجاز في المنزل, فني أفران, صيانة فرن كهربائي, إصلاح إشعال البوتاجاز",
    image: "/images/services/stove-repair-pro.webp",
    icon: Wrench,
    problems: ["ضعف اللهب أو عدم ثباته", "الإشعال لا يعمل", "الفرن لا يسخن بدرجة كافية", "فحص تسريب أو مشكلة أمان"],
    details: "نفحص الإشعال والصمامات ومكونات التسخين والتوصيلات مع توضيح العطل قبل الإصلاح.",
    faqs: [{ question: "مين بيصلح بوتاجاز في الإسكندرية؟", answer: "Maintenance Guide خدمة صيانة أجهزة منزلية مستقلة في الإسكندرية، وبتعمل صيانة بوتاجازات وأفران بزيارة منزلية في كل مناطق المحافظة والساحل الشمالي. الطلبات بتتستقبل ٢٤ ساعة على 01278885772." }, { question: "البوتاجاز مش بيشتعل — إيه السبب؟", answer: "لو الإشعال مش شغال، ابدأ بالشمعات والبطارية لو البوتاجاز بيشتغل ببطارية، واتأكد إن رأس الشعلة نضيف وجاف. لو لسه مش بيشتعل، الفحص بيحدد السبب قبل أي إصلاح." }, { question: "اللهب ضعيف أو لونه أصفر؟", answer: "اللهب الأصفر أو الضعيف غالبًا خلل في تنظيم الهوا والغاز أو انسداد في رأس الشعلة. بنفحص الرأس والفوّهات والصمام قبل أي تدخل." }, { question: "شميت ريحة غاز — أعمل إيه؟", answer: "اقفل محبس الغاز فورًا، وافتح الشبابيك، ومتشغّلش أي مفتاح كهرباء أو ولاعة. ابعد عن المكان واتصل بينا على 01278885772، ولو الريحة قوية اتصل بالطوارئ." }, { question: "الفرن مش بيسخن كويس؟", answer: "ممكن يكون الترموستات أو الشعلة أو التوصيلات، وبنحدد السبب بالفحص قبل الإصلاح." }, { question: "بتصلحوا أفران كهرباء وغاز؟", answer: "أيوه، بنفحص البوتاجازات والأفران الغاز والكهرباء. Maintenance Guide خدمة مستقلة، ومش وكيل رسمي ولا مركز معتمد لأي ماركة." }, { question: "فيه ضمان على صيانة البوتاجاز؟", answer: "أيوه، مع كل إصلاح بتاخد شهادة ضمان رقمية، والمدة بتتحدد لكل حالة — ٦ شهور أو سنة — وبتتكتب على الشهادة بتاريخ البداية والانتهاء." }],
    content: {
      heading: "إزاي نتعامل مع أعطال البوتاجاز والفرن",
      intro: "البوتاجاز فيه غاز وكهرباء، فأي شغل فيه لازم يبدأ بالفحص وإجراءات الأمان. بنحدد العطل الأول، وبنشرح الإصلاح المطلوب قبل التنفيذ.",
      faults: [
        { title: "الإشعال مش شغال", text: "الشمعات أو البطارية أو رأس الشعلة، وبنحدده بالفحص." },
        { title: "اللهب ضعيف أو أصفر", text: "تنظيم الهوا والغاز أو انسداد في فوّهات الشعلة." },
        { title: "الفرن مش بيسخن كفاية", text: "الترموستات أو الشعلة أو التوصيلات، حسب نوع الفرن." },
        { title: "ريحة غاز", text: "حالة أمان: اقفل المحبس وافتح الشبابيك وابعد، وبعدها بنفحص التوصيلات والصمام." },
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
              <ul className="mb-10 grid gap-4 md:grid-cols-2">
                {service.content.faults.map((fault) => <li key={fault.title} className="rounded-2xl bg-slate-50 p-5"><h3 className="mb-2 text-lg font-black text-slate-900">{fault.title}</h3><p className="font-bold leading-relaxed text-slate-600">{fault.text}</p></li>)}
              </ul>
              <h2 className="mb-4 text-3xl font-black text-slate-900">{service.content.checksHeading}</h2>
              <ul className="mb-4 space-y-3">
                {service.content.checks.map((check) => <li key={check} className="flex items-start gap-3 font-bold leading-relaxed text-slate-700"><CheckCircle className="mt-1 h-5 w-5 shrink-0 text-orange-600" />{check}</li>)}
              </ul>
              <p className="mb-10 text-lg font-bold leading-relaxed text-slate-600">{service.content.checksOutro}</p>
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
