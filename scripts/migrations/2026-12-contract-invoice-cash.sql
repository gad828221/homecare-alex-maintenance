-- قيد الخزنة لفاتورة عقد الصيانة: نصيب/مصاريف الفني مبلغ يدوي، والباقي حصة الشركة
alter table contracts_invoices add column if not exists technician_cost numeric default 0;
alter table contracts_invoices add column if not exists company_share numeric default 0;
