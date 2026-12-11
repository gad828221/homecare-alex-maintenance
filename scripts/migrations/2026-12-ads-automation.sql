-- بيانات «إعلانات جوجل» الأوتوماتيكية: نقرات بالساعة لكل فئة + إجراءات التحويل + سجل التحديث.
-- المصدر: سكربت جوجل (قراءة فقط) بيبعت البيانات إلى /api/ads-ingest بمفتاح سري.
-- القراءة في البرنامج: مدير النظام ومدير العمليات فقط. الكتابة: service role فقط (من غير سياسات كتابة).

-- ١) نقرات جوجل بالساعة لكل فئة
create table if not exists public.ads_clicks_hourly (
  day date not null,
  account_id text not null default '702-619-8256',
  hour smallint not null,
  category text not null default 'other',
  clicks integer not null default 0,
  impressions integer not null default 0,
  cost numeric(12,2) not null default 0,
  updated_at timestamptz not null default now(),
  constraint ads_clicks_hourly_pkey primary key (day, account_id, hour, category),
  constraint ads_clicks_hourly_hour_check check (hour >= 0 and hour <= 23)
);

alter table public.ads_clicks_hourly enable row level security;

drop policy if exists ads_clicks_hourly_staff_select on public.ads_clicks_hourly;
create policy ads_clicks_hourly_staff_select on public.ads_clicks_hourly
  for select to authenticated
  using (public.current_staff_role() = any (array['admin'::text, 'manager'::text]));

-- ٢) أرقام إجراءات التحويل اليومية (نقرات الاتصال / نقرات واتساب / المكالمات ...)
create table if not exists public.ads_conversions_daily (
  day date not null,
  account_id text not null default '702-619-8256',
  action_name text not null,
  conversions numeric(12,2) not null default 0,
  updated_at timestamptz not null default now(),
  constraint ads_conversions_daily_pkey primary key (day, account_id, action_name)
);

alter table public.ads_conversions_daily enable row level security;

drop policy if exists ads_conversions_daily_staff_select on public.ads_conversions_daily;
create policy ads_conversions_daily_staff_select on public.ads_conversions_daily
  for select to authenticated
  using (public.current_staff_role() = any (array['admin'::text, 'manager'::text]));

-- ٣) ملاحظات/تحذيرات جوجل لليوم (من السكربت)
create table if not exists public.ads_daily_notes (
  day date not null,
  account_id text not null default '702-619-8256',
  note text not null,
  updated_at timestamptz not null default now(),
  constraint ads_daily_notes_pkey primary key (day, account_id, note)
);

alter table public.ads_daily_notes enable row level security;

drop policy if exists ads_daily_notes_staff_select on public.ads_daily_notes;
create policy ads_daily_notes_staff_select on public.ads_daily_notes
  for select to authenticated
  using (public.current_staff_role() = any (array['admin'::text, 'manager'::text]));

-- ٤) سجل آخر تحديث من جوجل (عشان الصفحة تقول آخر مرة وصلت فيها بيانات)
create table if not exists public.ads_ingest_log (
  id bigserial primary key,
  account_id text not null default '702-619-8256',
  day_from date,
  day_to date,
  rows_written integer not null default 0,
  source text not null default 'google_script',
  note text,
  created_at timestamptz not null default now()
);

alter table public.ads_ingest_log enable row level security;

drop policy if exists ads_ingest_log_staff_select on public.ads_ingest_log;
create policy ads_ingest_log_staff_select on public.ads_ingest_log
  for select to authenticated
  using (public.current_staff_role() = any (array['admin'::text, 'manager'::text]));

-- ٥) المفتاح السري اللي السكربت بيبعت بيه (بدون أي سياسة = لا يقرأه غير service role)
create table if not exists public.ads_ingest_secret (
  id smallint primary key default 1,
  token text not null,
  updated_at timestamptz not null default now()
);

alter table public.ads_ingest_secret enable row level security;
