type AdEventParams = Record<string, string | number | boolean | undefined>;

type TrackingWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  gtag?: (...args: unknown[]) => void;
};

const GOOGLE_ADS_SEND_TO = 'AW-16803756129/VKiiCJbVvbwdEOHw08w-';
const PHONE_CLICK_SEND_TO = 'AW-16803756129/92liCN34vrwdEOHw08w-';
const WHATSAPP_CLICK_SEND_TO = 'AW-16803756129/_sCuCIu1vrwdEOHw08w-';
type UserDataInput = { name?: string; phone?: string; address?: string };

const BOOKING_CITY = 'الإسكندرية';
const BOOKING_REGION = 'ALX';
const BOOKING_COUNTRY = 'EG';

function normalizePhoneNumber(phone?: string): string | undefined {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return undefined;
  const withCountry = digits.startsWith('20') ? digits : `20${digits.replace(/^0+/, '')}`;
  if (withCountry.length < 11 || withCountry.length > 13) return undefined;
  return `+${withCountry}`;
}

/**
 * يبني بيانات المستخدم (مشفّرة تلقائيًا بواسطة gtag) للتحويلات المحسّنة.
 * أي حقل فاضي أو غير صالح بيتجاهل، والدالة ما بترميش خطأ أبدًا.
 */
export function buildUserData(input: UserDataInput): Record<string, unknown> | undefined {
  try {
    const userData: Record<string, unknown> = {};
    const phoneNumber = normalizePhoneNumber(input.phone);
    if (phoneNumber) userData.phone_number = phoneNumber;
    const street = (input.address || '').trim().replace(/\s+/g, ' ');
    if (street) {
      const [firstName, ...restOfName] = (input.name || '')
        .trim()
        .replace(/\s+/g, ' ')
        .split(' ')
        .filter(Boolean);
      const address: Record<string, string> = {
        street,
        city: BOOKING_CITY,
        region: BOOKING_REGION,
        country: BOOKING_COUNTRY,
      };
      if (firstName) address.first_name = firstName;
      if (restOfName.length) address.last_name = restOfName.join(' ');
      userData.address = address;
    }
    return Object.keys(userData).length ? userData : undefined;
  } catch {
    return undefined;
  }
}


function readBookingFieldsFromDom(): Record<string, unknown> | undefined {
  try {
    if (typeof document === 'undefined') return undefined;
    const valueOf = (name: string): string | undefined => {
      const element = document.querySelector('input[name="' + name + '"]') as HTMLInputElement | null;
      return element && typeof element.value === 'string' ? element.value : undefined;
    };
    return buildUserData({
      name: valueOf('customer_name'),
      phone: valueOf('phone'),
      address: valueOf('address'),
    });
  } catch {
    return undefined;
  }
}

export function trackPhoneClick(): void {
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
}

export function trackWhatsAppClick(): void {
  if (typeof window === 'undefined') return;
  const trackingWindow = window as TrackingWindow;
  const event = { event: 'whatsapp_click', lead_type: 'whatsapp_contact', page_path: window.location.pathname };
  trackingWindow.dataLayer = trackingWindow.dataLayer || [];
  trackingWindow.dataLayer.push(event);
  if (typeof trackingWindow.gtag === 'function') {
    trackingWindow.gtag('event', 'whatsapp_click', event);
    trackingWindow.gtag('event', 'conversion', {
      send_to: WHATSAPP_CLICK_SEND_TO,
      transport_type: 'beacon',
    });
  }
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
  userData?: Record<string, unknown>,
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
  const effectiveUserData = userData || readBookingFieldsFromDom();
  if (typeof trackingWindow.gtag === 'function') {
    if (effectiveUserData) {
      try {
        trackingWindow.gtag('set', 'user_data', effectiveUserData);
      } catch {
        // لا نوقف التحويل أو إرسال الطلب أبدًا
      }
    }
    trackingWindow.gtag('event', 'generate_lead', event);
    trackingWindow.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_SEND_TO,
      transaction_id: typeof params.transaction_id === 'string' ? params.transaction_id : undefined,
    });
    if (userData) {
      try {
        trackingWindow.gtag('set', 'user_data', {});
      } catch {
        // لا نوقف التحويل أو إرسال الطلب أبدًا
      }
    }
  }
}
