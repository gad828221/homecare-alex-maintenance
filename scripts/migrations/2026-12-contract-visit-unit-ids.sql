-- زيارة عقد بوحدات مختارة: unit_ids = null يعني كل الوحدات النشطة (سلوك الزيارات القديمة)
alter table public.contracts_visits add column if not exists unit_ids uuid[];

create or replace function public.tech_my_contract_visits()
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'visit_id', v.id, 'date', v.scheduled_date, 'status', v.status,
    'customer', c.customer_name, 'address', c.address, 'template', c.checklist_template,
    'units', (select coalesce(jsonb_agg(jsonb_build_object('unit_id',u.id,'label',u.label,'hp',u.capacity_hp,'location',u.location)),'[]')
              from contracts_units u where u.contract_id=c.id and u.active
                and (v.unit_ids is null or u.id = any(v.unit_ids))))), '[]')
  from contracts_visits v join contracts_contracts c on c.id=v.contract_id
  where public.current_staff_role()='tech' and v.status='scheduled'
    and v.technician_id = (public._tech_caller()).id;
$function$;
