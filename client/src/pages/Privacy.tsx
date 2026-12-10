import Footer from "../components/Footer";
import Header from "../components/Header";

export default function Privacy() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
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
