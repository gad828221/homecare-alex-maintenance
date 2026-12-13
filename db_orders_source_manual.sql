-- إضافة قيم المصدر الجديدة اللي بتيجي من سؤال «عرفت عننا منين؟» في فورم الحجز.
-- ده امتداد لقيد orders_source_check الموجود، من غير أي تغيير في البيانات.
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_source_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_source_check CHECK (
  source IS NULL OR source = ANY (ARRAY[
    'جوجل ادس','بحث جوجل','خرائط جوجل','فيسبوك','تيك توك','انستجرام','يوتيوب',
    'حد قالي','شوفت العربية','عميل قديم','أخرى','غير معروف'
  ]::text[])
);
