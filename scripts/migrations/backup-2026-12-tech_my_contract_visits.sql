-- backup of public.tech_my_contract_visits taken 2026-12-05 before unit_ids change
CREATE OR REPLACE FUNCTION public.tech_my_contract_visits()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'visit_id', v.id, 'date', v.scheduled_date, 'status', v.status,
    'customer', c.customer_name, 'address', c.address, 'template', c.checklist_template,
    'units', (select coalesce(jsonb_agg(jsonb_build_object('unit_id',u.id,'label',u.label,'hp',u.capacity_hp,'location',u.location)),'[]')
              from contracts_units u where u.contract_id=c.id and u.active))), '[]')
  from contracts_visits v join contracts_contracts c on c.id=v.contract_id
  where public.current_staff_role()='tech' and v.status='scheduled'
    and v.technician_id = (public._tech_caller()).id;
$function$;
