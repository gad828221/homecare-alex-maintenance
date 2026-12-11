type AdEventParams = Record<string, string | number | boolean | undefined>;

type TrackingWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  gtag?: (...args: unknown[]) => void;
};

const GOOGLE_ADS_SEND_TO = 'AW-16803756129/VKiiCJbVvbwdEOHw08w-';
const PHONE_CLICK_SEND_TO = 'AW-16803756129/92liCN34vrwdEOHw08w-';
const WHATSAPP_CLICK_SEND_TO = 'AW-16803756129/_sCuCIu1vrwdEOHw08w-';

// نفس وسم GA4 المتوصل من ٢٦ نوفمبر — مش بنضيف وسم تاني ومش بنغيّر الـID.
const GA4_MEASUREMENT_ID = 'G-KZCN8MVTLL';

// صفحات داخلية للعميل (فاتورة/إيصال استلام/تتبع أوردر): بنعلّم أحداثها وصفحاتها بـ staff_page
// عشان نفصلها عن زوار العملاء من غير ما نستخدم فلاتر GA اللي بتمسح الداتا.
const INTERNAL_CUSTOMER_PAGE = /^\/(invoice|pickup-receipt|track\/)/;

export const isInternalCustomerPage = (path: string = window.location.pathname): boolean =>
  INTERNAL_CUSTOMER_PAGE.test(path);

const SERVICE_BY_PATH: Record<string, string> = {
  '/refrigerator-service': 'refrigerator',
  '/washing-machine-service': 'washing_machine',
  '/air-conditioner-service': 'air_conditioner',
  '/stove-service': 'stove',
  '/water-heater-service': 'water_heater',
  '/dishwasher-service': 'dishwasher',
};

const currentService = (path: string = window.location.pathname): string | undefined => SERVICE_BY_PATH[path];

// مكان الضغط: هيدر / فوتر / الزرار العائم / نص الصفحة. ممكن يتحدد صراحة بـ data-ga-placement.
const placementOf = (element?: Element | null): string => {
  if (!element) return 'unknown';
  const explicit = element.closest('[data-ga-placement]');
  if (explicit) return explicit.getAttribute('data-ga-placement') || 'unknown';
  if (element.closest('header')) return 'header';
  if (element.closest('footer')) return 'footer';
  if (element.closest('[class*="fixed"]')) return 'floating';
  return 'page_body';
};

// حدث GA4 خالص: بيتبعت للـ GA4 بس (send_to) عشان ما يختلطش بإجراءات تحويل Google Ads.
export function ga4Event(name: string, params: AdEventParams = {}): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  if (typeof trackingWindow.gtag !== 'function') return;
  trackingWindow.gtag('event', name, {
    send_to: GA4_MEASUREMENT_ID,
    page_path: window.location.pathname,
    staff_page: isInternalCustomerPage() ? 'true' : 'false',
    ...params,
  });
}

export function trackPhoneClick(element?: Element | null): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  const event = { event: 'phone_click', lead_type: 'phone_number_click', page_path: window.location.pathname };
  trackingWindow.dataLayer = trackingWindow.dataLayer || [];
  trackingWindow.dataLayer.push(event);
  if (typeof trackingWindow.gtag === 'function') {
    trackingWindow.gtag('event', 'conversion', {
      send_to: PHONE_CLICK_SEND_TO,
      transport_type: 'beacon',
    });
  }
  ga4Event('call_click', {
    placement: placementOf(element),
    service: currentService(),
  });
}

export function trackWhatsAppClick(element?: Element | null): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  const event = { event: 'whatsapp_click', lead_type: 'whatsapp_contact', page_path: window.location.pathname };
  trackingWindow.dataLayer = trackingWindow.dataLayer || [];
  trackingWindow.dataLayer.push(event);
  if (typeof trackingWindow.gtag === 'function') {
    trackingWindow.gtag('event', 'conversion', {
      send_to: WHATSAPP_CLICK_SEND_TO,
      transport_type: 'beacon',
    });
  }
  ga4Event('whatsapp_click', {
    placement: placementOf(element),
    service: currentService(),
  });
}

export function trackBookingStart(params: AdEventParams = {}): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  const event = { event: 'begin_booking', lead_type: 'maintenance_booking_start', page_path: window.location.pathname, ...params };
  trackingWindow.dataLayer = trackingWindow.dataLayer || [];
  trackingWindow.dataLayer.push(event);
  if (typeof trackingWindow.gtag === 'function') trackingWindow.gtag('event', 'begin_booking', event);
}

export function trackBookingConversion(
  params: AdEventParams = {},
): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  const event = {
    event: 'generate_lead',
    lead_type: 'maintenance_booking',
    page_path: window.location.pathname,
    ...params,
  };
  trackingWindow.dataLayer = trackingWindow.dataLayer || [];
  trackingWindow.dataLayer.push(event);
  if (typeof trackingWindow.gtag === 'function') {
    trackingWindow.gtag('event', 'generate_lead', event);
    trackingWindow.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_SEND_TO,
      transaction_id: typeof params.transaction_id === 'string' ? params.transaction_id : undefined,
    });
  }
}

// إرسال الفورم بنجاح — من غير أي بيانات شخصية (مفيش اسم/تليفون/إيميل).
export function trackBookingSubmit(params: AdEventParams = {}): void {
  ga4Event('booking_submit', {
    service: currentService(),
    ...params,
  });
}

// تحديث باراميتر staff_page للصفحة الحالية، عشان أحداث page_view اللي GA4 بيبعتھا لوحده تاخده كمان.
export function setStaffPageParam(path: string = window.location.pathname): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  if (typeof trackingWindow.gtag !== 'function') return;
  trackingWindow.gtag('set', { staff_page: isInternalCustomerPage(path) ? 'true' : 'false' });
}
