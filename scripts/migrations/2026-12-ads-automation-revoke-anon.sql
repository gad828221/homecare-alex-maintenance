-- منع دور anon من جداول «إعلانات جوجل» بالكامل.
-- القراءة في البرنامج بتحصل بحساب مسجّل دخول (authenticated) وسياسات RLS هي اللي بتحدد مين يقرأ.
-- الكتابة بتحصل من /api/ads-ingest بدور service role فقط.
-- كل الجداول دي جديدة بالكامل (additive) — مفيش أي جدول موجود متأثر.

revoke all on public.ads_clicks_hourly from anon;
revoke all on public.ads_conversions_daily from anon;
revoke all on public.ads_daily_notes from anon;
revoke all on public.ads_ingest_log from anon;
revoke all on public.ads_ingest_secret from anon;

-- نفس المنع من الدور العام public كطبقة زيادة
revoke all on public.ads_clicks_hourly from public;
revoke all on public.ads_conversions_daily from public;
revoke all on public.ads_daily_notes from public;
revoke all on public.ads_ingest_log from public;
revoke all on public.ads_ingest_secret from public;
