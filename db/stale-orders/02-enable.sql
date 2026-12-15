-- Operator only, AFTER explicit approval. Run once as the database owner with pg_cron enabled.
-- 05:00 UTC daily = 07:00 Cairo standard time / 08:00 Cairo summer time.
select cron.schedule('mg-stale-orders-daily', '0 5 * * *', 'select public.mg_cancel_stale_orders();');
