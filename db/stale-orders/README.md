# Daily stale-order policy

The migration does not run or schedule any order update by itself. The daily operations report adds an informational count of still-open orders registered more than 7 days ago; it takes no action.

Activation: install `01-install.sql` as database owner, run `select * from public.mg_close_stale_orders(true);` (dry run, read-only) and confirm the list, then run `02-enable.sql`. Rollback is one line: `03-disable.sql`.

## What gets closed

Only orders that are `pending`, with no technician and no assigned technician, no completion or profit history, no paid flag, no invoice date or approval, no parts record, no deposit, no receipt, and no linked or described cash-ledger entry. Amounts of any kind must be zero. Age is measured from the last recorded activity, not registration: the greatest of `created_at`, `completed_at`, `receipt_updated_at`, `invoice_date`, the latest audit entry for the order, the latest cash-ledger entry, and the latest device receipt.

The reason appended as its own last line, keeping any previous text exactly:

`لا يوجد نشاط على الأوردر منذ ٣٠ يومًا — تم غلقها بواسطة مدير النظام`

Each closure writes one audit line in `notifications` (order number, last activity date, reason, Cairo close time). Reopening is one step from the order card: the «إعادة فتح» button sets the order back to `pending` and removes that reason line.

## Schedule

`0 4,5 * * *` UTC with an in-function guard that only runs when the Cairo hour is 7, so it fires at 07:00 Cairo in both winter and summer. Disabling does not revert previous closures. Only the database owner can call these functions; an expired lock timeout aborts the whole run, so check `cron.job_run_details` instead of retrying blindly.
