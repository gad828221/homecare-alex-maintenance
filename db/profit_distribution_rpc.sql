-- تقوية أمان توزيع الأرباح: صلاحيات صريحة + فحص دور المتصل + معاينة للمبالغ قبل التأكيد.
-- مفيش أي تعديل أو حذف لأي قيد قديم في cash_ledger.

-- 1) هل المتصل مدير نظام نشط؟ (نفس الدور اللي بيظهر له زر التوزيع في اللوحة)
create or replace function public.profit_distribution_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users u
    where u.auth_user_id = auth.uid()
      and coalesce(u.is_active, true) = true
      and lower(coalesce(u.role,'')) = 'admin'
  );
$$;

revoke all on function public.profit_distribution_is_admin() from public;
revoke all on function public.profit_distribution_is_admin() from anon;
grant execute on function public.profit_distribution_is_admin() to authenticated;

-- 2) حساب المتبقي (قراءة فقط) — نفس معادلة الواجهة القديمة بالحرف.
create or replace function public._pending_profit_state(p_target_date date)
returns table (pct numeric, day_total numeric, cum_paid numeric, total numeric)
language sql
stable
security definer
set search_path = public
as $$
  with l as (
    select type, coalesce(amount,0)::numeric as amount,
           to_char(date,'YYYY-MM-DD') as d,
           coalesce(description,'') as descr
    from cash_ledger
  ),
  inc as (
    select l.d as src, sum(l.amount) as day_income
    from l
    where l.type = 'income'
      and l.d between '2026-09-03' and to_char(p_target_date,'YYYY-MM-DD')
      and (l.descr like '%أرباح شركة من أوردر%'
           or l.descr like '%ربح أوردر%'
           or l.descr like '%أرباح شركة من عقد%'
           or l.descr like '%[دخل يدوي قابل للتوزيع]%')
    group by l.d
  ),
  day as (
    select i.src, i.day_income,
           coalesce((select sum(x.amount) from l x
                     where x.type = 'profit_distribution'
                       and x.descr not like '%توزيع تراكمي%'
                       and (x.descr like '%أرباح يوم '||i.src||'%'
                            or x.descr like '%عن يوم '||i.src||'%'
                            or (x.d = i.src and x.descr not like '%ترحيل عن يوم%'))),0) as distributed
    from inc i
  ),
  totals as (
    select coalesce((select sum(share_percentage) from partners
                     where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0),0) as pct,
           coalesce((select sum(round((day_income * (select coalesce(sum(share_percentage),0) from partners
                                                   where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0) / 100) - distributed, 2))
                     from day
                     where round((day_income * (select coalesce(sum(share_percentage),0) from partners
                                                where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0) / 100) - distributed, 2) > 0.009),0) as day_total,
           coalesce((select sum(amount) from l where type = 'profit_distribution' and descr like '%توزيع تراكمي%'),0) as cum_paid
  )
  select totals.pct, totals.day_total, totals.cum_paid, round(totals.day_total - totals.cum_paid, 2)
  from totals;
$$;

revoke all on function public._pending_profit_state(date) from public;
revoke all on function public._pending_profit_state(date) from anon;
grant execute on function public._pending_profit_state(date) to authenticated;

-- 3) معاينة التوزيع: بترجع المبالغ لكل شريك قبل أي كتابة (للتأكيد في اللوحة).
create or replace function public.preview_pending_profits(p_target_date date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_pct numeric; v_day_total numeric; v_cum numeric; v_total numeric;
  v_n int := 0; v_i int := 0; v_allocated numeric := 0; v_share numeric;
  v_partners jsonb := '[]'::jsonb;
  r record;
begin
  if not public.profit_distribution_is_admin() then
    raise exception 'not_authorized: توزيع الأرباح متاح لمدير النظام فقط' using errcode = '42501';
  end if;

  select pct, day_total, cum_paid, total into v_pct, v_day_total, v_cum, v_total
  from public._pending_profit_state(p_target_date);

  if coalesce(v_pct,0) <= 0 then
    return jsonb_build_object('status','error','total',0,'partners','[]'::jsonb,
      'message','لا توجد نسب شركاء صالحة للتوزيع. تأكد من وجود شريك نشط ونسبته أكبر من صفر.');
  end if;

  if coalesce(v_total,0) <= 0.009 then
    return jsonb_build_object('status','ok','total',0,'partners','[]'::jsonb,
      'message','تم توزيع كل الأرباح المستحقة حتى '||to_char(p_target_date,'YYYY-MM-DD')||' بالفعل، ولا يوجد توزيع مكرر.');
  end if;

  select count(*) into v_n from partners
  where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0;

  for r in
    select name, share_percentage from partners
    where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0
    order by created_at desc
  loop
    v_i := v_i + 1;
    if v_i = v_n then
      v_share := round(v_total - v_allocated, 2);
    else
      v_share := round(v_total * r.share_percentage / v_pct, 2);
      v_allocated := v_allocated + v_share;
    end if;
    v_partners := v_partners || jsonb_build_object('name', r.name, 'percentage', r.share_percentage, 'share', v_share);
  end loop;

  return jsonb_build_object('status','ok','total',round(v_total,2),'partners',v_partners,
    'message','المستحق للتوزيع حتى '||to_char(p_target_date,'YYYY-MM-DD')||': '||to_char(round(v_total,2),'FM999999999990.00')||' ج.م');
end;
$$;

revoke all on function public.preview_pending_profits(date) from public;
revoke all on function public.preview_pending_profits(date) from anon;
grant execute on function public.preview_pending_profits(date) to authenticated;

-- 4) التنفيذ: قفل + فحص دور + إعادة حساب جوه نفس الترانزاكشن + كتابة بس لو فيه متبقي.
create or replace function public.distribute_pending_profits(p_target_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pct numeric; v_day_total numeric; v_cum numeric; v_total numeric;
  v_allocated numeric := 0; v_distributed numeric := 0; v_entries int := 0;
  v_n int := 0; v_i int := 0; v_share numeric; v_pct_text text;
  v_partners jsonb := '[]'::jsonb;
  r record;
begin
  perform pg_advisory_xact_lock(hashtext('profit_distribution_lock')::bigint);

  if not public.profit_distribution_is_admin() then
    raise exception 'not_authorized: توزيع الأرباح متاح لمدير النظام فقط' using errcode = '42501';
  end if;

  select pct, day_total, cum_paid, total into v_pct, v_day_total, v_cum, v_total
  from public._pending_profit_state(p_target_date);

  if coalesce(v_pct,0) <= 0 then
    return jsonb_build_object('status','error','distributed',0,'entries',0,
      'message','لا توجد نسب شركاء صالحة للتوزيع. تأكد من وجود شريك نشط ونسبته أكبر من صفر.');
  end if;

  if coalesce(v_total,0) <= 0.009 then
    return jsonb_build_object('status','ok','distributed',0,'entries',0,
      'message','تم توزيع كل الأرباح المستحقة حتى '||to_char(p_target_date,'YYYY-MM-DD')||' بالفعل، ولا يوجد توزيع مكرر.');
  end if;

  select count(*) into v_n from partners
  where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0;

  for r in
    select name, share_percentage from partners
    where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0
    order by created_at desc
  loop
    v_i := v_i + 1;
    if v_i = v_n then
      v_share := round(v_total - v_allocated, 2);
    else
      v_share := round(v_total * r.share_percentage / v_pct, 2);
      v_allocated := v_allocated + v_share;
    end if;
    continue when v_share <= 0;

    v_pct_text := trim(trailing '.' from trim(trailing '0' from r.share_percentage::text));
    insert into cash_ledger (type, amount, description, date)
    values ('profit_distribution', v_share,
            '📤 توزيع أرباح: '||r.name||' ('||v_pct_text||'%) - توزيع تراكمي حتى '||to_char(p_target_date,'YYYY-MM-DD'),
            p_target_date);

    v_distributed := v_distributed + v_share;
    v_entries := v_entries + 1;
    v_partners := v_partners || jsonb_build_object('name', r.name, 'share', v_share);
  end loop;

  return jsonb_build_object('status','ok','distributed',round(v_distributed,2),'entries',v_entries,
    'partners',v_partners,
    'message','تم توزيع '||to_char(round(v_distributed,2),'FM999999999990.00')||' ج.م للأيام المستحقة حتى '||to_char(p_target_date,'YYYY-MM-DD'));
end;
$$;

revoke all on function public.distribute_pending_profits(date) from public;
revoke all on function public.distribute_pending_profits(date) from anon;
grant execute on function public.distribute_pending_profits(date) to authenticated;
