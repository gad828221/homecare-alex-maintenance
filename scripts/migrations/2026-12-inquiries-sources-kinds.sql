-- استفسارات: مصادر جديدة (واتساب / مكالمة) ونوع جديد (استفسار سعر)
-- القيود القديمة كانت بتمنع القيم دي، فأي تسجيل بالمصدر أو النوع الجديد كان بيترفض (23514).
-- التعديل بيوسّع القيم المسموحة بس، من غير أي تغيير في البيانات.

alter table public.inquiries drop constraint inquiries_kind_check;
alter table public.inquiries add constraint inquiries_kind_check
  check (kind = any (array['inquiry','price_inquiry','competitor','wrong_number','existing_customer','other']::text[]));

alter table public.inquiries drop constraint inquiries_source_check;
alter table public.inquiries add constraint inquiries_source_check
  check (source = any (array['google_ads','website','whatsapp','call','unknown']::text[]));

-- الرجوع (لازم الأول ترجّع أي صفوف بالقيم الجديدة لقيم قديمة، وإلا هيرفض):
-- alter table public.inquiries drop constraint inquiries_kind_check;
-- alter table public.inquiries add constraint inquiries_kind_check
--   check (kind = any (array['inquiry','competitor','wrong_number','existing_customer','other']::text[]));
-- alter table public.inquiries drop constraint inquiries_source_check;
-- alter table public.inquiries add constraint inquiries_source_check
--   check (source = any (array['google_ads','website','unknown']::text[]));
