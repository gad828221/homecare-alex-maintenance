// مدة الضمان حرة: الفني أو المدير يختار من اختيارات سريعة أو يكتب المدة بنفسه.
// «بدون ضمان» تفضل متاحة كحالة استثنائية، لكن لازم يتكتب سبب قصير ويظهر في التقارير.
export const NO_WARRANTY_VALUE = 'بدون ضمان';
export const WARRANTY_REASON_TAG = 'سبب بدون ضمان';

export const WARRANTY_PRESETS: { value: string; label: string }[] = [
  { value: '1 شهر', label: 'شهر' },
  { value: 'شهرين', label: 'شهرين' },
  { value: '3 أشهر', label: '3 أشهر' },
  { value: '6 أشهر', label: '6 أشهر' },
  { value: '1 سنة', label: 'سنة' },
  { value: '2 سنة', label: 'سنتين' },
];

export const NO_WARRANTY_REASON_PRESETS = ['العميل رفض الضمان', 'جهاز قديم', 'قطعة الغيار مش أصلية', 'اتفاق خاص مع العميل'];

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export const normalizeWarrantyDigits = (value: unknown) => String(value ?? '')
  .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
  .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)));

export const isNoWarranty = (period: unknown) => String(period || '').includes('بدون');

// عدد الشهور من نص مدة الضمان. الافتراضي ٦ شهور زي السلوك القديم.
export const parseWarrantyMonths = (period: unknown, fallback = 6) => {
  const text = normalizeWarrantyDigits(period).trim();
  if (!text || isNoWarranty(text)) return 0;
  const digits = text.match(/(\d+)/);
  const count = digits ? parseInt(digits[1], 10) : 0;
  if (text.includes('سنتين')) return 24;
  if (text.includes('سنة') || text.includes('سنوات')) return (count || 1) * 12;
  if (text.includes('شهرين')) return 2;
  if (text.includes('شهر') || text.includes('أشهر') || text.includes('اشهر')) return count || fallback;
  return count || fallback;
};

export const getWarrantyReason = (adminNotes: unknown): string => {
  const match = String(adminNotes || '').match(new RegExp(`\\[${WARRANTY_REASON_TAG}:\\s*([^\\]]+)\\]`));
  return match ? match[1].trim() : '';
};

export const removeWarrantyReasonMarker = (adminNotes: unknown) => String(adminNotes || '')
  .replace(new RegExp(`\\n?\\[${WARRANTY_REASON_TAG}:[^\\]]*\\]`, 'g'), '')
  .trim();

// بيشيل السبب القديم قبل ما يكتب الجديد، عشان ما يتكررش في الملاحظات.
export const setWarrantyReasonMarker = (adminNotes: unknown, reason: unknown) => {
  const base = removeWarrantyReasonMarker(adminNotes);
  const clean = String(reason || '').replace(/[\[\]\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
  return clean ? `${base}${base ? '\n' : ''}[${WARRANTY_REASON_TAG}: ${clean}]` : base;
};
