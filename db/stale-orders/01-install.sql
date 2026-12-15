-- Install only. This file does not schedule, enable, or execute any cancellation.
begin;

-- النص المعتمد للإغلاق (نفس الصياغة اللي اتوافق عليها من صاحب الحساب).
create or replace function public.mg_stale_reason()
returns text language sql immutable as $$
  select 'لا يوجد نشاط على الأوردر منذ ٣٠ يومًا — تم غلقها بواسطة مدير النظام'::text;
$$;

-- الأوردرات المرشحة: قيد الانتظار، بدون فني، بدون أي أثر مالي أو ضمان أو مرتجع،
-- ومرّ على آخر نشاط مسجل عليها ٣٠ يوم كاملة.
create or replace function public.mg_stale_order_candidates(p_as_of timestamptz default now())
returns table(order_id integer, order_number text, last_activity_at timestamptz)
language sql stable security definer set search_path=public,pg_catalog as $$
  select o.id, o.order_number, a.last_activity_at
  from public.orders o
  cross join lateral (
    select greatest(
      coalesce(o.created_at,'1900-01-01'::timestamp),
      coalesce(o.completed_at,'1900-01-01'::timestamp),
      coalesce(o.receipt_updated_at,'1900-01-01'::timestamp),
      coalesce(o.invoice_date::timestamp,'1900-01-01'::timestamp),
      coalesce((select max(n.created_at) from public.notifications n
                where n.details like '{"audit":true%'
                  and (n.details::jsonb->>'entity') = 'orders'
                  and (n.details::jsonb->>'entity_id') = o.id::text),'1900-01-01'::timestamp),
      coalesce((select max(l.created_at) from public.cash_ledger l where l.related_order_id = o.id),'1900-01-01'::timestamp),
      coalesce((select max(r.created_at) from public.device_receipts r where r.order_id = o.id),'1900-01-01'::timestamp)
    )::timestamptz as last_activity_at
  ) a
  where o.deleted_at is null
    and o.status = 'pending'
    and nullif(trim(coalesce(o.technician,'')),'') is null
    and nullif(trim(coalesce(o.assigned_technician,'')),'') is null
    and o.completed_at is null
    and o.actual_completion_date is null
    and o.profit_added_date is null
    and coalesce(o.is_paid,false) = false
    and coalesce(o.invoice_approved,false) = false
    and coalesce(o.profit_added_to_cash,false) = false
    and coalesce(o.profit_distributed_to_partners,false) = false
    and o.invoice_date is null
    and o.receipt_updated_at is null
    and lower(trim(coalesce(o.parts_used,''))) in ('','لا توجد','لا يوجد')
    and coalesce(o.total_amount,0) = 0 and coalesce(o.expenses,0) = 0
    and coalesce(o.parts_cost,0) = 0 and coalesce(o.transport_cost,0) = 0
    and coalesce(o.net_amount,0) = 0 and coalesce(o.company_share,0) = 0
    and coalesce(o.technician_share,0) = 0 and coalesce(o.inspection_amount,0) = 0
    and coalesce(o.deposit_amount,0) = 0
    and nullif(trim(coalesce(o.order_number,'')),'') is not null
    and not exists (select 1 from public.device_receipts r
                    where r.order_id = o.id or upper(trim(r.order_number)) = upper(trim(o.order_number)))
    and not exists (select 1 from public.cash_ledger l
                    where l.related_order_id = o.id
                       or upper(trim(o.order_number)) = any(regexp_split_to_array(upper(coalesce(l.description,'')),'[^A-Z0-9-]+')))
    and a.last_activity_at < p_as_of - interval '30 days'
  order by a.last_activity_at, o.id;
$$;

-- الإغلاق: p_dry_run = true يرجّع القائمة فقط بدون أي تعديل.
create or replace function public.mg_close_stale_orders(p_dry_run boolean default true)
returns table(order_id integer, order_number text, last_activity_at timestamptz)
language plpgsql volatile security definer set search_path=public,pg_catalog as $$
declare
  v_reason constant text := public.mg_stale_reason();
begin
  set local lock_timeout = '3s';

  if coalesce(p_dry_run,true) then
    return query select c.order_id, c.order_number, c.last_activity_at
                 from public.mg_stale_order_candidates(now()) c;
    return;
  end if;

  -- قفل صفوف المرشحين قبل التعديل حتى لا يتعارض مع أي تحرير في نفس اللحظة.
  perform 1 from public.orders o
   where o.id in (select c.order_id from public.mg_stale_order_candidates(now()) c)
   for update;

  return query
  with cand as (
    select * from public.mg_stale_order_candidates(now())
  ), closed as (
    update public.orders o
       set status = 'cancelled',
           technician_note = case
             when nullif(trim(coalesce(o.technician_note,'')),'') is null then v_reason
             else rtrim(o.technician_note, chr(10)) || chr(10) || v_reason
           end
      from cand c
     where o.id = c.order_id
    returning o.id as id, o.order_number
  ), audit as (
    insert into public.notifications(action, details, user_name, created_at)
    select 'إغلاق آلي: أوردر بلا نشاط ٣٠ يومًا',
           jsonb_build_object(
             'audit', true,
             'entity', 'orders',
             'entity_id', cl.id,
             'operation', 'إغلاق آلي لأوردر بلا نشاط',
             'order_number', cl.order_number,
             'last_activity_at', to_char(c.last_activity_at at time zone 'Africa/Cairo','YYYY-MM-DD'),
             'reason', v_reason,
             'closed_at', to_char(now() at time zone 'Africa/Cairo','YYYY-MM-DD HH24:MI'),
             'before', jsonb_build_object('status','pending'),
             'after', jsonb_build_object('status','cancelled'),
             'changed_at', to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"')
           )::text,
           'مدير النظام',
           now()
      from closed cl join cand c on c.order_id = cl.id
    returning 1 as ok
  )
  select cl.id, cl.order_number, c.last_activity_at
    from closed cl join cand c on c.order_id = cl.id;
end;
$$;

-- المشغّل اليومي: لا يشتغل إلا لو الساعة في القاهرة ٧ صباحًا.
create or replace function public.mg_run_stale_orders_daily()
returns void language plpgsql volatile security definer set search_path=public,pg_catalog as $$
begin
  if extract(hour from (now() at time zone 'Africa/Cairo')) <> 7 then
    return;
  end if;
  perform public.mg_close_stale_orders(false);
end;
$$;

revoke all on function public.mg_stale_order_candidates(timestamptz) from public, anon, authenticated;
revoke all on function public.mg_close_stale_orders(boolean) from public, anon, authenticated;
revoke all on function public.mg_run_stale_orders_daily() from public, anon, authenticated;

commit;
