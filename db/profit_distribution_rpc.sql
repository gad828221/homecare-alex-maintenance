-- توزيع أرباح الشركاء كعملية واحدة داخل قاعدة البيانات.
-- الهدف: منع أي توزيع مزدوج لو ضغط مديران الزر في نفس اللحظة.
-- القفل: pg_advisory_xact_lock أول حاجة، والمتبقي يُحسب من جديد جوه نفس الترانزاكشن،
-- والقيود تُكتب فقط لو المتبقي أكبر من 0.009. مفيش أي تعديل أو حذف لأي قيد قديم.
create or replace function public.distribute_pending_profits(p_target_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start date := date '2026-09-03';
  v_pct numeric := 0;
  v_day_total numeric := 0;
  v_cum_paid numeric := 0;
  v_total numeric := 0;
  v_allocated numeric := 0;
  v_distributed numeric := 0;
  v_entries int := 0;
  v_n int := 0;
  v_i int := 0;
  v_share numeric;
  v_pct_text text;
  v_partners jsonb := '[]'::jsonb;
  r record;
begin
  perform pg_advisory_xact_lock(hashtext('profit_distribution_lock')::bigint);

  select coalesce(sum(share_percentage),0) into v_pct
  from partners
  where coalesce(is_active,true) = true
    and coalesce(share_percentage,0) > 0;

  if v_pct <= 0 then
    return jsonb_build_object('status','error','distributed',0,'entries',0,
      'message','لا توجد نسب شركاء صالحة للتوزيع. تأكد من وجود شريك نشط ونسبته أكبر من صفر.');
  end if;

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
      and l.d between to_char(v_start,'YYYY-MM-DD') and to_char(p_target_date,'YYYY-MM-DD')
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
  pend as (
    select round((day_income * v_pct / 100) - distributed, 2) as day_pending from day
  )
  select coalesce(sum(day_pending),0) into v_day_total from pend where day_pending > 0.009;

  select coalesce(sum(amount),0) into v_cum_paid
  from cash_ledger
  where type = 'profit_distribution' and coalesce(description,'') like '%توزيع تراكمي%';

  v_total := round(v_day_total - v_cum_paid, 2);

  if v_total <= 0.009 then
    return jsonb_build_object('status','ok','distributed',0,'entries',0,
      'message','تم توزيع كل الأرباح المستحقة حتى '||to_char(p_target_date,'YYYY-MM-DD')||' بالفعل، ولا يوجد توزيع مكرر.');
  end if;

  select count(*) into v_n
  from partners
  where coalesce(is_active,true) = true and coalesce(share_percentage,0) > 0;

  for r in
    select name, share_percentage
    from partners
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
