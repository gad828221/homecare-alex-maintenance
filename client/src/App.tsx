import React, { useEffect, useState, lazy, Suspense } from 'react';
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Phone, MessageCircle, Calendar } from "lucide-react";
import { blockAnalytics, isInternalCustomerPage, setStaffPageParam, unblockAnalytics } from './utils/adTracking';
// EmployeeChat removed as per user request (v3.2.8)
import { readAuthSession } from './utils/authSession';
import { syncOneSignalIdentity } from './utils/oneSignalIdentity';

const WHATSAPP_MSG = `أهلًا، أنا جاي من موقع Maintenance Guide ومحتاج صيانة جهاز منزلي في الإسكندرية.
اسم العميل:
نوع الجهاز:
العنوان:
وصف العطل:`;
const WHATSAPP_URL = `https://wa.me/201558625259?text=${encodeURIComponent(WHATSAPP_MSG)}`;

const PUBLIC_PATHS = new Set([
  '/', '/privacy', '/login', '/invoice', '/pickup-receipt', '/feedback', '/track',
  '/samsung-service', '/lg-service', '/sharp-service',
  '/toshiba-service', '/zanussi-service', '/unionaire-service',
  '/fresh-service', '/white-whale-service', '/ariston-service',
  '/beko-service', '/hoover-service', '/indesit-service',
  '/refrigerator-service', '/washing-machine-service', '/air-conditioner-service',
  '/stove-service', '/water-heater-service', '/dishwasher-service', '/service-areas', '/montaza-service', '/sidi-bishr-service', '/north-coast-service', '/articles/washer-not-draining', '/articles/fridge-not-cooling', '/articles/fridge-water-leak', '/answers', '/fb', '/yt', '/tt', '/ig',
  ...brandApplianceSlugs.map((slug) => `/${slug}`),
  ...brandFaultSlugs.map((slug) => `/${slug}`),
  ...areaPages.map((page) => `/${page.slug}`),
]);

const Privacy = lazy(() => import("./pages/Privacy"));
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/LoginPage"));
const TechPortal = lazy(() => import("./pages/TechnicianPortal"));
const DataEntry = lazy(() => import("./pages/DataEntryPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const ProtectedOrders = lazy(() => import("./components/ProtectedOrders"));
const InvoicePage = lazy(() => import("./pages/InvoicePage"));
const PickupReceiptPage = lazy(() => import("./pages/PickupReceiptPage"));
const FeedbackPage = lazy(() => import("./pages/FeedbackPage"));
const OrderTracking = lazy(() => import("./pages/OrderTracking"));

const SamsungService = lazy(() => import("./pages/SamsungService"));
const LGService = lazy(() => import("./pages/LGService"));
const SharpService = lazy(() => import("./pages/SharpService"));
const ToshibaService = lazy(() => import("./pages/ToshibaService"));
const ZanussiService = lazy(() => import("./pages/ZanussiService"));
const UnionaireService = lazy(() => import("./pages/UnionaireService"));
const FreshService = lazy(() => import("./pages/FreshService"));
const WhiteWhaleService = lazy(() => import("./pages/WhiteWhaleService"));
const AristonService = lazy(() => import("./pages/AristonService"));
const BekoService = lazy(() => import("./pages/BekoService"));
const HooverService = lazy(() => import("./pages/HooverService"));
const IndesitService = lazy(() => import("./pages/IndesitService"));
const ApplianceServiceRoute = lazy(() => import("./pages/ApplianceServiceRoute"));
const ServiceAreas = lazy(() => import("./pages/ServiceAreas"));
const Answers = lazy(() => import("./pages/Answers"));
const MontazaService = lazy(() => import("./pages/MontazaService"));
const SidiBishrService = lazy(() => import("./pages/SidiBishrService"));
const NorthCoastService = lazy(() => import("./pages/NorthCoastService"));
const SourceLink = lazy(() => import("./pages/SourceLink"));
const ArticleWasherNotDraining = lazy(() => import("./pages/ArticleWasherNotDraining"));
const ArticleFridgeNotCooling = lazy(() => import("./pages/ArticleFridgeNotCooling"));
const ArticleFridgeWaterLeak = lazy(() => import("./pages/ArticleFridgeWaterLeak"));
const StaffRuntime = lazy(() => import("./components/StaffRuntime"));
import { brandApplianceSlugs } from "./pages/brandApplianceSlugs";
import { brandFaultSlugs } from "./pages/brandFaultSlugs";
import { areaPages } from "./pages/areaPagesData";
import { installWhatsAppSourceTagging } from "./utils/sourceLinks";
const AreaPageRoute = lazy(() => import("./pages/AreaPageRoute"));
const BrandApplianceRoute = lazy(() => import("./pages/BrandAppliancePage").then((m) => ({ default: m.BrandApplianceRoute })));
const BrandFaultRoute = lazy(() => import("./pages/BrandFaultPage").then((m) => ({ default: m.BrandFaultRoute })));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600 font-bold">جاري التحميل...</p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/samsung-service" component={SamsungService} />
        <Route path="/lg-service" component={LGService} />
        <Route path="/sharp-service" component={SharpService} />
        <Route path="/toshiba-service" component={ToshibaService} />
        <Route path="/zanussi-service" component={ZanussiService} />
        <Route path="/unionaire-service" component={UnionaireService} />
        <Route path="/fresh-service" component={FreshService} />
        <Route path="/white-whale-service" component={WhiteWhaleService} />
        <Route path="/ariston-service" component={AristonService} />
        <Route path="/beko-service" component={BekoService} />
        <Route path="/hoover-service" component={HooverService} />
        <Route path="/indesit-service" component={IndesitService} />
        <Route path="/refrigerator-service"><ApplianceServiceRoute serviceKey="refrigerator" /></Route>
        <Route path="/washing-machine-service"><ApplianceServiceRoute serviceKey="washing" /></Route>
        <Route path="/air-conditioner-service"><ApplianceServiceRoute serviceKey="airConditioner" /></Route>
        <Route path="/stove-service"><ApplianceServiceRoute serviceKey="stove" /></Route>
        <Route path="/water-heater-service"><ApplianceServiceRoute serviceKey="waterHeater" /></Route>
        <Route path="/dishwasher-service"><ApplianceServiceRoute serviceKey="dishwasher" /></Route>
        <Route path="/service-areas" component={ServiceAreas} />
        <Route path="/fb"><SourceLink platform="fb" /></Route>
        <Route path="/yt"><SourceLink platform="yt" /></Route>
        <Route path="/tt"><SourceLink platform="tt" /></Route>
        <Route path="/ig"><SourceLink platform="ig" /></Route>
        <Route path="/montaza-service" component={MontazaService} />
        <Route path="/sidi-bishr-service" component={SidiBishrService} />
        <Route path="/north-coast-service" component={NorthCoastService} />
        <Route path="/articles/washer-not-draining" component={ArticleWasherNotDraining} />
        <Route path="/articles/fridge-not-cooling" component={ArticleFridgeNotCooling} />
        <Route path="/articles/fridge-water-leak" component={ArticleFridgeWaterLeak} />
        <Route path="/answers" component={Answers} />
        {brandApplianceSlugs.map((slug) => (
          <Route key={slug} path={`/${slug}`} component={BrandApplianceRoute} />
        ))}
        {brandFaultSlugs.map((slug) => (
          <Route key={slug} path={`/${slug}`} component={BrandFaultRoute} />
        ))}
        {areaPages.map((page) => (
          <Route key={page.slug} path={`/${page.slug}`} component={AreaPageRoute} />
        ))}
        <Route path="/orders" component={ProtectedOrders} />
        <Route path="/login" component={Login} />
        <Route path="/tech-portal" component={TechPortal} />
        <Route path="/data-entry" component={DataEntry} />
        <Route path="/invoice" component={InvoicePage} />
        <Route path="/pickup-receipt" component={PickupReceiptPage} />
        <Route path="/feedback" component={FeedbackPage} />
        <Route path="/track/:orderNumber" component={OrderTracking} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function AnalyticsRouteTracker() {
  const [location] = useLocation();
  useEffect(() => {
    const path = location || window.location.pathname;
    // صفحات العميل الداخلية: وقف إرسال أي حاجة لجوجل (بتتطبّق مع كل تنقّل، مش أول تحميل بس).
    if (isInternalCustomerPage(path)) {
      blockAnalytics();
      return;
    }
    unblockAnalytics();
    // بيحدّث staff_page للصفحة الحالية قبل أي حدث أو page_view تالي.
    setStaffPageParam(path);
  }, [location]);
  return null;
}

function FloatingButtons() {
  const path = window.location.pathname;
  const bookingHref = path === '/' ? '#booking-form' : path.endsWith('-service') ? '#booking' : '/#booking-form';
  const [bookingInView, setBookingInView] = useState(false);

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let pollId: number | undefined;

    const attach = () => {
      if (observer) return true;
      const targets = ['booking', 'booking-form', 'contact']
        .map((id) => document.getElementById(id))
        .filter((element): element is HTMLElement => Boolean(element));
      if (targets.length === 0) return false;
      observer = new IntersectionObserver(
        (entries) => setBookingInView(entries.some((entry) => entry.isIntersecting)),
        { threshold: 0.12 },
      );
      targets.forEach((target) => observer!.observe(target));
      return true;
    };

    setBookingInView(false);
    if (!attach()) {
      pollId = window.setInterval(() => {
        if (attach() && pollId !== undefined) window.clearInterval(pollId);
      }, 300);
    }

    return () => {
      if (pollId !== undefined) window.clearInterval(pollId);
      observer?.disconnect();
    };
  }, [path]);

  return (
    <div
      aria-hidden={bookingInView}
      className={`fixed bottom-2 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none transition-all duration-300 md:bottom-6 ${bookingInView ? 'translate-y-6 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <div className={`flex w-full max-w-lg items-center gap-1.5 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-2xl backdrop-blur md:max-w-md ${bookingInView ? 'pointer-events-none' : 'pointer-events-auto'}`}>
      {SERVICE_MAINTENANCE ? (
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-green-600 px-2 text-xs font-black text-white transition-colors hover:bg-green-700 sm:text-sm"
          aria-label="احجز على واتساب"
        >
          <MessageCircle className="h-4 w-4" /> احجز على واتساب
        </a>
      ) : (
      <a
        href={bookingHref}
        onClick={(e) => {
          const target = document.getElementById('booking') || document.getElementById('booking-form') || document.getElementById('contact');
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-orange-600 px-2 text-xs font-black text-white transition-colors hover:bg-orange-700 sm:text-sm"
        aria-label="حجز فني صيانة"
      >
        <Calendar className="h-4 w-4" /> احجز فني
      </a>
      )}
      <a 
        href="tel:01278885772"
        className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-blue-600 px-2 text-xs font-black text-white transition-colors hover:bg-blue-700 sm:text-sm"
        aria-label="اتصال"
      >
        <Phone className="h-4 w-4" /> اتصال
      </a>
      <a 
        href={WHATSAPP_URL}
        target="_blank" 
        rel="noopener noreferrer" 
        className="flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-green-600 px-2 text-xs font-black text-white transition-colors hover:bg-green-700 sm:text-sm"
        aria-label="واتساب"
      >
        <MessageCircle className="h-4 w-4" /> واتساب
      </a>
      </div>
    </div>
  );
}

// نافذة صيانة الخدمة: النموذج مخفي والزرار بيحوّل على واتساب لحد رجوع الداتابيز.
const SERVICE_MAINTENANCE = Date.now() >= Date.parse('2026-12-29T22:00:00Z') && Date.now() < Date.parse('2027-01-03T22:00:00Z');

function AppContent() {
  const currentPath = window.location.pathname;

  // التحقق مما إذا كان المسار يتبع الإدارة/الموظفين
  const isStaffPath = ['/login', '/orders', '/tech-portal', '/data-entry'].some((path) => currentPath.startsWith(path));

  // v4.4.1: تحميل manager-theme.css ديناميكيًا وحصريًا لمسارات الإدارة والعمل.
  // الهدف: منع تسريب ألوان لوحة المدير إلى صفحات الزوار (الرئيسية / التتبع / الفاتورة ...).
  // ملاحظة: لا نُعيد التحميل عند الانتقال، فقط عند تغيّر حالة isStaffPath.
  useEffect(() => {
    if (!isStaffPath) return;
    let cancelled = false;
    import("./manager-theme.css").catch((error) => {
      if (!cancelled) console.warn('[Maintenance Guide] manager-theme.css load failed:', error);
    });
    return () => { cancelled = true; };
  }, [isStaffPath]);

  // كل مسار له هوية تثبيت مستقلة: الزوار لا يرثون تطبيق الموظفين والعكس صحيح.
  useEffect(() => {
    const manifestLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifestLink) {
      if (isStaffPath) manifestLink.setAttribute('href', '/staff-manifest.webmanifest');
      else manifestLink.removeAttribute('href');
    }

    // لا نلغي عامل OneSignal الحالي؛ فهو العامل المطلوب للإشعارات الخارجية.
    // تنظيف العامل القديم الخاص بـ Updater فقط، إن وُجد.
    if (isStaffPath && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
        const legacyWorkers = registrations.filter((registration) => {
          const scriptUrl = registration.active?.scriptURL || registration.waiting?.scriptURL || '';
          return scriptUrl.includes('/OneSignalSDKUpdaterWorker.js');
        });
        await Promise.all(legacyWorkers.map((registration) => registration.unregister()));
      }).catch((error) => console.warn('[Maintenance Guide] Legacy push worker cleanup failed:', error));
    }

    // الربط الصامت مع OneSignal للموظفين والمديرين بهوية موحدة
    if (isStaffPath) {
      const { user, role } = readAuthSession();
      if (user) syncOneSignalIdentity(user, role || user.role);
    }
  }, [currentPath, isStaffPath]);

  // Keep staff pages noindex without duplicating the static robots meta.
  useEffect(() => {
    if (!isStaffPath) return;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex,nofollow,noarchive');
  }, [isStaffPath]);

  // إخفاء أزرار الاتصال في صفحات الإدارة والعمل
  const hideFloatingButtons = [
    "/orders", "/tech-portal", "/data-entry", "/login", "/answers"
  ].includes(currentPath.replace(/\/+$/, "") || "/");

  return (
    <>
      <Suspense fallback={<LoadingFallback />}>
        <Router />
      </Suspense>
      {!hideFloatingButtons && <FloatingButtons />}
    </>
  );
}

function App() {
  useEffect(() => {
    // أي زرار واتساب على الموقع بياخد سطر المصدر قبل ما يفتح.
    installWhatsAppSourceTagging();
  }, []);

  useEffect(() => {
    // A trailing slash (e.g. /service-areas/) must match the same route as /service-areas.
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';

    const checkAuth = () => {
      const { role } = readAuthSession();
      
      if (role && currentPath === '/login') {
        const params = new URLSearchParams(window.location.search);
        const redirectPath = params.get('redirect');

        if (redirectPath && !PUBLIC_PATHS.has(redirectPath)) {
          window.location.replace(`${redirectPath}${window.location.search}`);
        } else if (role === 'tech') window.location.replace('/tech-portal');
        else if (role === 'data-entry') window.location.replace('/data-entry');
        else window.location.replace('/orders');
        return;
      }

      // المدير والمدير العام يستطيعان مراجعة واجهة الزوار، بينما الفني ومدخل البيانات داخل بوابتهما فقط.
      if (role && currentPath === '/') {
        if (role === 'tech') window.location.replace(`/tech-portal${window.location.search}`);
        else if (role === 'data-entry') window.location.replace(`/data-entry${window.location.search}`);
        return;
      }

      if (currentPath === '/') return;

      // الفنيون يعملون داخل البوابة فقط ولا يمكنهم فتح واجهة الزوار أو صفحات التتبع العامة.
      // يظل الوصول العام متاحًا للزائر غير المسجّل كالمعتاد.
      const isVisitorPath = PUBLIC_PATHS.has(currentPath) || currentPath.startsWith('/track/');
      if (role === 'tech' && isVisitorPath) {
        window.location.replace(`/tech-portal${window.location.search}`);
        return;
      }

      if ((PUBLIC_PATHS.has(currentPath) || currentPath.startsWith('/track/')) && !window.location.search.includes('source=pwa')) return;

      if (!role && !PUBLIC_PATHS.has(currentPath)) {
        window.location.replace('/login' + window.location.search);
        return;
      }

      if (role === 'tech' && !currentPath.startsWith('/tech-portal')) {
        window.location.replace(`/tech-portal${window.location.search}`);
      } else if (role === 'data-entry' && !currentPath.startsWith('/data-entry')) {
        window.location.replace(`/data-entry${window.location.search}`);
      } else if (role && ['admin', 'manager', 'viewer'].includes(role) && !currentPath.startsWith('/orders')) {
        window.location.replace(`/orders${window.location.search}`);
      }
    };

    checkAuth();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-center" richColors />
          <AnalyticsRouteTracker />
          {['/login', '/orders', '/tech-portal', '/data-entry'].some((path) => window.location.pathname.startsWith(path)) ? (
            <Suspense fallback={<LoadingFallback />}><StaffRuntime><AppContent /></StaffRuntime></Suspense>
          ) : <AppContent />}
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
