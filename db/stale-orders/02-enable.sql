-- Operator only, AFTER explicit approval. Requires the pg_cron extension.
-- The job fires at 04:00 and 05:00 UTC; the function itself returns unless the
-- Cairo local hour is 7, so it closes once a day at 07:00 Cairo all year round.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname='mg-stale-orders-daily';
select cron.schedule('mg-stale-orders-daily', '0 4,5 * * *', 'select public.mg_run_stale_orders_daily();');
