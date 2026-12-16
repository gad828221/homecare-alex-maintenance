// Internal tags written by the staff app ([مصدر التسجيل: ...], [بيانات المتابعة: {...}], [سجل بواسطة: ...])
// must never reach the customer. Returns only customer-safe text (empty string if nothing is left).
export function customerSafeNote(raw: unknown): string {
  return String(raw || '')
    .replace(/\[\s*بيانات المتابعة[\s\S]*$/g, '')
    .replace(/\[[^\]]*(?:مصدر التسجيل|سجل بواسطة|مسجل بواسطة|بيانات المتابعة|سبب بدون ضمان)[^\]]*\]/g, '')
    .replace(/\{[^{}]*(?:nextAction|followUpDate|blocker|owner)[^{}]*\}/g, '')
    .trim();
}
