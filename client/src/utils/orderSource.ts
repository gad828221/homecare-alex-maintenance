export const ORDER_SOURCES = [
  'جوجل ادس',
  'بحث جوجل',
  'خرائط جوجل',
  'فيسبوك',
  'تيك توك',
  'انستجرام',
  'يوتيوب',
  'حد قالي',
  'شوفت العربية',
  'عميل قديم',
  'أخرى',
  'غير معروف',
] as const;

/** الاختيارات اللي بتظهر للعميل في فورم الحجز: «عرفت عننا منين؟». */
export const MANUAL_SOURCE_CHOICES = [
  { label: 'جوجل', value: 'بحث جوجل' },
  { label: 'فيسبوك', value: 'فيسبوك' },
  { label: 'حد قالي', value: 'حد قالي' },
  { label: 'شوفت العربية', value: 'شوفت العربية' },
  { label: 'تاني', value: 'أخرى' },
] as const;

export type OrderSource = typeof ORDER_SOURCES[number];

const FIRST_TOUCH_KEY = 'mg_first_touch_source';

const normalize = (value: string) => String(value || '').trim().toLowerCase();

/** يستنتج مصدر الزيارة من رابط الصفحة أو من الصفحة اللي جيت منها. */
export function detectSourceFromLocation(search: string, referrer: string): OrderSource | null {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(search || '');
  } catch {
    params = new URLSearchParams('');
  }
  const utmSource = normalize(params.get('utm_source') || '');
  const utmMedium = normalize(params.get('utm_medium') || '');
  const gclid = params.get('gclid') || params.get('gbraid') || params.get('wbraid');
  const fbclid = params.get('fbclid');
  const ref = normalize(referrer);

  if (gclid) return 'جوجل ادس';
  if (utmMedium === 'maps' || utmSource === 'maps' || utmSource === 'google_maps' || utmSource === 'google-maps') return 'خرائط جوجل';
  if (utmSource === 'google' || utmSource === 'googleads' || utmSource === 'adwords' || utmMedium === 'cpc' && utmSource.includes('google')) return 'جوجل ادس';
  if (utmSource === 'facebook' || utmSource === 'fb' || utmSource === 'meta' || fbclid) return 'فيسبوك';
  if (utmSource === 'tiktok' || utmSource === 'tik_tok') return 'تيك توك';
  if (utmSource === 'instagram' || utmSource === 'ig') return 'انستجرام';
  if (utmSource === 'youtube') return 'يوتيوب';

  if (ref) {
    if (ref.includes('google.') && ref.includes('/maps')) return 'خرائط جوجل';
    if (ref.includes('google.')) return 'جوجل ادس';
    if (ref.includes('facebook.') || ref.includes('fb.')) return 'فيسبوك';
    if (ref.includes('tiktok.')) return 'تيك توك';
    if (ref.includes('instagram.')) return 'انستجرام';
    if (ref.includes('youtube.') || ref.includes('youtu.be')) return 'يوتيوب';
  }
  return null;
}

/** بيتحفظ أول مصدر جيه منه الزائر، عشان لو رجع تاني بعد يومين ما نضيّعش الإعلان. */
export function captureFirstTouchSource(): void {
  try {
    if (localStorage.getItem(FIRST_TOUCH_KEY)) return;
    const detected = detectSourceFromLocation(window.location.search, document.referrer);
    if (detected) localStorage.setItem(FIRST_TOUCH_KEY, detected);
  } catch {
    // التخزين مقفول في بعض المتصفحات — مش مشكلة، بنكمل من غير حفظ.
  }
}

export function resolveOrderSource(): OrderSource {
  try {
    const stored = localStorage.getItem(FIRST_TOUCH_KEY);
    if (stored) return stored as OrderSource;
  } catch {
    // تجاهل
  }
  return detectSourceFromLocation(window.location.search, document.referrer) || 'غير معروف';
}

/**
 * المصدر النهائي للأوردر: إجابة العميل اليدوية بتكمّل بس لما الكشف الأوتوماتيكي
 * مايعرفش المصدر، عشان إعلان جوجل اللي جاب الزيارة ما يتلغييش.
 */
export function mergeManualSource(detected: OrderSource, manualAnswer: string): OrderSource {
  const manual = String(manualAnswer || '').trim();
  if (!manual) return detected;
  if (!detected || detected === 'غير معروف') return manual as OrderSource;
  return detected;
}

/** بيثبّت المصدر من لينك قصير زي /fb — بيحترم قاعدة «أول مصدر» عشان الإعلان ما يضيعش. */
export function setFirstTouchSource(source: OrderSource): void {
  try {
    if (localStorage.getItem(FIRST_TOUCH_KEY)) return;
    localStorage.setItem(FIRST_TOUCH_KEY, source);
  } catch {
    // التخزين مقفول — بنكمل عادي.
  }
}
