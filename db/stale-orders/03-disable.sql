select cron.unschedule(jobid) from cron.job where jobname='mg-stale-orders-daily';
