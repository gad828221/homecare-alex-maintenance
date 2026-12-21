-- جدول أرقام Google Analytics 4 اليومية المستخدم في تبويب «إعلانات جوجل».
-- يوميًا: تاريخ + مصدر/وسيط + صفحة وصول، مع عدّادات الأحداث المهمة (call_click / whatsapp_click / booking).
-- الكتابة من /api/ga4-ingest بمفتاح الخدمة فقط (upsert على المفتاح الثلاثي)، والقراءة لمدير النظام فقط.
create table if not exists public.ga4_daily_metrics (
  id bigserial primary key,
  day date not null,
  source_medium text not null default '(not set)',
  landing_page text not null default '(not set)',
  sessions integer not null default 0,
  total_users integer not null default 0,
  avg_engagement_seconds numeric(12,2) not null default 0,
  call_click integer not null default 0,
  whatsapp_click integer not null default 0,
  booking integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint ga4_daily_metrics_unique unique (day, source_medium, landing_page)
);
create index if not exists ga4_daily_metrics_day_idx on public.ga4_daily_metrics (day desc);
alter table public.ga4_daily_metrics enable row level security;
drop policy if exists ga4_daily_metrics_staff_select on public.ga4_daily_metrics;
create policy ga4_daily_metrics_staff_select on public.ga4_daily_metrics
  for select to authenticated using (current_staff_role() = 'admin'::text);
revoke all on public.ga4_daily_metrics from anon;
revoke insert, update, delete, truncate, references, trigger on public.ga4_daily_metrics from authenticated;
grant select on public.ga4_daily_metrics to authenticated;
