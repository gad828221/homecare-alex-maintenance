import SEO from "@/components/SEO";
import Footer from "../components/Footer";
import Header from "../components/Header";

export default function Privacy() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <SEO
        title="سياسة الخصوصية | بيانات الحجز وقياس الإعلانات — Maintenance Guide"
        description="إزاي بنستخدم بيانات حجز الصيانة (الاسم ورقم الموبايل والعنوان) في Maintenance Guide، وإزاي بنقيس نتيجة إعلانات جوجل من غير ما نشارك بياناتك، وطرق التواصل معانا."
        keywords="سياسة الخصوصية, خصوصية بيانات العملاء, صيانة أجهزة منزلية الإسكندرية, قياس الإعلانات, Maintenance Guide"
      />
      <Header />
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-24 pt-14 leading-relaxed sm:px-8">
        <h1 className="text-3xl font-black sm:text-4xl">الخصوصية</h1>
        <section className="space-y-2" aria-labelledby="privacy-booking">
          <h2 id="privacy-booking" className="text-xl font-bold">بيانات الحجز</h2>
          <p>بناخد اسمك ورقم موبايلك وعنوان الحجز عشان نتواصل معاك ونرتب زيارة الصيانة.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-measurement">
          <h2 id="privacy-measurement" className="text-xl font-bold">قياس نتيجة الإعلانات</h2>
          <p>بنقيس عدد الحجوزات اللي تمت على الموقع من غير ما نشارك اسمك أو رقم موبايلك أو عنوان الحجز مع جوجل لقياس الإعلانات.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-share">
          <h2 id="privacy-share" className="text-xl font-bold">مين بيشوف بياناتك</h2>
          <p>بيانات الحجز بتظهر لفريق استقبال الطلبات والفني المسؤول عن الزيارة بس، عشان يقدروا يتواصلوا معاك وينفذوا الصيانة. مش بنبيع بياناتك ومبنشاركهاش مع أي جهة تانية إلا لو جهة قانونية طلبتها.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-retention">
          <h2 id="privacy-retention" className="text-xl font-bold">مدة الاحتفاظ بالبيانات</h2>
          <p>بنحتفظ ببيانات الحجز والفواتير للمدة اللي بتحتاجها المتابعة والضمان والمحاسبة. لو حابب نحذف بياناتك قبل كده، كلّمنا وهنراجع الطلب.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-storage">
          <h2 id="privacy-storage" className="text-xl font-bold">ملفات تعريف الارتباط والتخزين المحلي</h2>
          <p>الموقع بيستخدم تخزين محلي بسيط في متصفحك لحفظ مصدر الزيارة وتفضيلات العرض، عشان تجربتك تبقى أسهل في الزيارة الجاية. التخزين ده مش بيبعت بياناتك لأي جهة تالتة.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-rights">
          <h2 id="privacy-rights" className="text-xl font-bold">حقوقك على بياناتك</h2>
          <p>تقدر تسأل عن البيانات المسجلة باسمك، وتطلب تصحيحها أو حذفها، وتوقف أي رسائل متابعة. بنرد على الطلبات دي من خلال رقم التواصل اللي تحت.</p>
        </section>
        <section className="space-y-2" aria-labelledby="privacy-contact">
          <h2 id="privacy-contact" className="text-xl font-bold">الاتصال وواتساب</h2>
          <p>بنقيس الضغط على زرار الاتصال أو واتساب على الموقع. قياس الضغط مش بيبعت لجوجل كلام المكالمة أو نص رسالة واتساب.</p>
          <p>لو عندك سؤال عن بياناتك، تقدر تتواصل معانا على <a href="tel:01278885772" className="font-semibold text-green-800 underline" dir="ltr">01278885772</a>.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
