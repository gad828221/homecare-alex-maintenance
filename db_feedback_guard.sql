create or replace function public.submit_customer_feedback(p_order_number text, p_rating integer, p_comment text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_order text := btrim(coalesce(p_order_number,''));
  v_comment text := nullif(btrim(coalesce(p_comment,'')), '');
  v_details text;
begin
  if v_order = '' then
    return jsonb_build_object('status','invalid','message','order number required');
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    return jsonb_build_object('status','invalid','message','rating must be 1..5');
  end if;

  -- تقييم واحد فقط لكل أوردر: لو فيه تقييم سابق لنفس رقم الأوردر، نرفض من غير أي كتابة.
  if exists (
    select 1 from public.notifications n
    where n.action = 'تقييم عميل'
      and n.details like '%' || v_order || ':%'
  ) then
    return jsonb_build_object('status','duplicate');
  end if;

  v_details := '⭐ تقييم العميل للأوردر ' || v_order || ': ' || p_rating || '/5'
               || case when v_comment is not null then ' | التعليق: ' || v_comment else '' end;

  insert into public.notifications (action, details, user_name, created_at)
  values ('تقييم عميل', v_details, 'العميل', now());

  return jsonb_build_object('status','ok');
end $$;

revoke all on function public.submit_customer_feedback(text, integer, text) from public;
grant execute on function public.submit_customer_feedback(text, integer, text) to anon, authenticated;
