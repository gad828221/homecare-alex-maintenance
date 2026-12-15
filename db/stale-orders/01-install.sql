-- Install only. This file does not schedule, enable, or execute any cancellation.
begin;
create or replace function public.mg_stale_order_candidates(as_of timestamp without time zone)
returns table(order_id integer, order_number text)
language sql stable security invoker set search_path=pg_catalog,public as $$
  select o.id, o.order_number
  from public.orders o
  where o.deleted_at is null
    and o.status in ('pending','in-progress','in_progress','inspected','deferred','returned')
    and o.created_at < as_of - interval '30 days'
    and nullif(trim(o.order_number),'') is not null
    and not coalesce(o.is_paid,false)
    and not coalesce(o.invoice_approved,false)
    and not coalesce(o.profit_added_to_cash,false)
    and not coalesce(o.profit_distributed_to_partners,false)
    and o.invoice_date is null and o.receipt_updated_at is null
    and o.completed_at is null and o.actual_completion_date is null and o.profit_added_date is null
    and nullif(trim(coalesce(o.parts_used,'')),'') is null
    and coalesce(o.total_amount,0)=0 and coalesce(o.expenses,0)=0
    and coalesce(o.parts_cost,0)=0 and coalesce(o.transport_cost,0)=0
    and coalesce(o.net_amount,0)=0 and coalesce(o.company_share,0)=0
    and coalesce(o.technician_share,0)=0 and coalesce(o.inspection_amount,0)=0
    and coalesce(o.deposit_amount,0)=0
    and not exists (select 1 from public.device_receipts r where r.order_id=o.id or upper(trim(r.order_number))=upper(trim(o.order_number)))
    and not exists (select 1 from public.cash_ledger l where l.related_order_id=o.id or upper(trim(o.order_number))=any(regexp_split_to_array(upper(coalesce(l.description,'')), '[^A-Z0-9-]+')))
  order by o.created_at,o.id;
$$;

create or replace function public.mg_cancel_stale_orders()
returns table(order_id integer, order_number text)
language plpgsql volatile security invoker set search_path=pg_catalog,public as $$
declare
  target_ids integer[];
  reason constant text := 'لم يتم الرد من قبل الفني — تم غلقها بواسطة مدير النظام';
begin
  -- Fail closed on contention. Block concurrent independent ledger/receipt inserts
  -- while checking eligibility and hold order-row locks against edits.
  set local lock_timeout = '2s';
  lock table public.cash_ledger, public.device_receipts in share mode;
  select array_agg(locked.id) into target_ids from (
    select o.id from public.orders o
    join public.mg_stale_order_candidates(timezone('UTC', statement_timestamp())) c on c.order_id=o.id
    order by o.id for update of o
  ) locked;
  if target_ids is null then return; end if;
  return query
  update public.orders o
  set status='cancelled', technician_note=case
    when o.technician_note is null or o.technician_note='' then reason
    else o.technician_note || chr(10) || reason end
  from public.mg_stale_order_candidates(timezone('UTC', statement_timestamp())) c
  where o.id=c.order_id and o.id=any(target_ids)
  returning o.id,o.order_number;
end;
$$;
revoke all on function public.mg_stale_order_candidates(timestamp), public.mg_cancel_stale_orders() from public, anon, authenticated, service_role;
commit;
