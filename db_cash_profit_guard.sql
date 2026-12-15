-- حماية من تكرار قيود أرباح الأوردر في الخزنة (cash_ledger)
-- الهدف: أي محاولة لتسجيل "أرباح شركة من أوردر" لأوردر عنده قيد أرباح موجود
-- تترفض من قاعدة البيانات نفسها (مش من الواجهة بس)، برسالة: أرباح الأوردر ده مسجلة بالفعل
--
-- القاعدة:
--   * القيد يعتبر "أرباح أوردر" لو related_order_id متسجل، أو لو الوصف فيه كلمة «أرباح» ورقم أوردر MG-...
--   * لو الأوردر عنده قيد أرباح income موجود بالفعل → نرفض الإدخال (ERRCODE 23505)
--   * القيود اليدوية اللي مش أرباح أوردر (مصروفات، تصفيات، أرباح عقود) مش متأثرة.

create or replace function public.extract_order_number(p_text text)
returns text
language sql
immutable
as $$
  select (regexp_match(coalesce(p_text, ''), 'MG-[0-9]+'))[1];
$$;

create or replace function public.cash_ledger_block_duplicate_order_profit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_number text;
  v_order_id     integer;
  v_is_profit    boolean;
  v_exists       boolean;
begin
  if new.type <> 'income' then
    return new;
  end if;

  v_is_profit := (new.related_order_id is not null)
             or (coalesce(new.description, '') ilike '%أرباح%' and public.extract_order_number(new.description) is not null);

  if not v_is_profit then
    return new;
  end if;

  if new.related_order_id is not null then
    select o.order_number into v_order_number from public.orders o where o.id = new.related_order_id;
  end if;

  if v_order_number is null then
    v_order_number := public.extract_order_number(new.description);
  end if;

  if v_order_number is null then
    return new;
  end if;

  select o.id into v_order_id from public.orders o where o.order_number = v_order_number limit 1;

  select exists (
    select 1
    from public.cash_ledger l
    where l.type = 'income'
      and l.id is distinct from new.id
      and (
        (v_order_id is not null and l.related_order_id = v_order_id)
        or (
          coalesce(l.description, '') ilike '%أرباح%'
          and coalesce(l.description, '') ilike '%' || v_order_number || '%'
        )
      )
  ) into v_exists;

  if v_exists then
    raise exception 'أرباح الأوردر ده مسجلة بالفعل' using errcode = '23505';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_cash_ledger_block_duplicate_order_profit on public.cash_ledger;
create trigger trg_cash_ledger_block_duplicate_order_profit
before insert or update on public.cash_ledger
for each row execute function public.cash_ledger_block_duplicate_order_profit();

-- تحقق سريع بعد التنفيذ (اختياري):
-- select count(*) from cash_ledger where type = 'income';
