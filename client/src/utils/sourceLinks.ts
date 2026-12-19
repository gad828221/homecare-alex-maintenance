import { resolveOrderSource, type OrderSource } from './orderSource';

/** رقم واتساب الاستقبال المستخدم في كل الموقع. */
export const WHATSAPP_NUMBER = '201558625259';
const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}`;

export interface SourceLinkEntry {
  path: string;
  label: string;
  source: OrderSource;
  message: string;
}

/**
 * لينكات المصدر القصيرة اللي بنحطها في البايو والكابشنات.
 * كل لينك بيفتح واتساب برسالة جاهزة فيها اسم المنصة.
 */
export const SOURCE_LINKS: SourceLinkEntry[] = [
  {
    path: 'fb',
    label: 'فيسبوك',
    source: 'فيسبوك',
    message: 'أهلاً، جايلك من فيسبوك وعايز أحجز صيانة جهاز منزلي في الإسكندرية.',
  },
  {
    path: 'yt',
    label: 'يوتيوب',
    source: 'يوتيوب',
    message: 'أهلاً، جايلك من يوتيوب وعايز أحجز صيانة جهاز منزلي في الإسكندرية.',
  },
  {
    path: 'tt',
    label: 'تيك توك',
    source: 'تيك توك',
    message: 'أهلاً، جايلك من تيك توك وعايز أحجز صيانة جهاز منزلي في الإسكندرية.',
  },
  {
    path: 'ig',
    label: 'انستجرام',
    source: 'انستجرام',
    message: 'أهلاً، جايلك من انستجرام وعايز أحجز صيانة جهاز منزلي في الإسكندرية.',
  },
];

export function whatsappLink(message: string): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
}

export function findSourceLink(path: string): SourceLinkEntry | undefined {
  const clean = String(path || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  return SOURCE_LINKS.find((entry) => entry.path === clean);
}

/** المصدر اللي بيتكتب في رسالة أي زرار واتساب على الموقع. */
export function currentSourceLabel(): string {
  const detected = resolveOrderSource();
  return detected && detected !== 'غير معروف' ? detected : 'الموقع';
}

/** بيضيف سطر المصدر لرسالة أي زرار واتساب على الموقع قبل ما يفتح. */
export function tagWhatsAppHref(href: string): string {
  if (!href || !href.includes(WHATSAPP_NUMBER)) return href;
  try {
    const url = new URL(href);
    const text = url.searchParams.get('text') || '';
    if (text.includes('المصدر:')) return href;
    const label = currentSourceLabel();
    url.searchParams.set('text', `${text}${text ? '\n\n' : ''}المصدر: ${label}`);
    return url.toString();
  } catch {
    return href;
  }
}

/**
 * بيشتغل مرة واحدة على مستوى الموقع: أي ضغطة على زرار واتساب بتاخد المصدر
 * الصح، سواء الزائر جه من إعلان أو من لينك سوشيال أو دخل الموقع مباشرة.
 */
export function installWhatsAppSourceTagging(): void {
  if (typeof document === 'undefined') return;
  if ((window as unknown as { __mgWaSourceInstalled?: boolean }).__mgWaSourceInstalled) return;
  (window as unknown as { __mgWaSourceInstalled?: boolean }).__mgWaSourceInstalled = true;

  const retag = (event: Event) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const tagged = tagWhatsAppHref(anchor.href);
    if (tagged !== anchor.href) anchor.setAttribute('href', tagged);
  };

  document.addEventListener('mousedown', retag, true);
  document.addEventListener('touchstart', retag, true);
  document.addEventListener('click', retag, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') retag(event);
  }, true);
}
