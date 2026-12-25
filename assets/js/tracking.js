// assets/js/tracking.js
//
// Consent-gated Google Analytics 4 + Google Ads conversion measurement.
//
// Privacy by design:
//  - Nothing is loaded and no cookie is set without an explicit "Alle
//    zulassen" in the consent bar (stored as 'statistik-consent').
//  - The page URL and title are NEVER sent: a URL such as ".../avws..." would
//    reveal a health topic of the visitor. Every page reports the neutral
//    code from <body data-page="lp1">; the code table is in
//    docs/tracking-setup.md.
//  - Only three events exist (phone_click, booking_open, email_click), with
//    two parameters: cta_location (hero / sticky / kontakt / ...) and
//    page_code. No form data, no free text, no health data.
//  - Ad personalisation is always denied, Google signals are off, so no
//    remarketing audiences can be built from visits to medical pages.
import { TRACKING } from './tracking-config.js';
import { safeStorage, getStatsConsent } from './dienste.js';

const EVENTS = {
  phone: 'phone_click',
  booking: 'booking_open',
  email: 'email_click',
};

export function trackingEnabled(cfg = TRACKING) {
  return Boolean(cfg.ga4MeasurementId || cfg.adsConversionId);
}

// Which conversion (if any) a click belongs to, and where on the page it sat.
export function classifyClick(target) {
  if (!target || !target.closest) return null;
  const el = target.closest('a[href^="tel:"], .js-open-321med, .js-email');
  if (!el) return null;
  let kind;
  if (el.matches('.js-open-321med')) kind = 'booking';
  else if (el.matches('.js-email')) kind = 'email';
  else kind = 'phone';
  const spot = el.closest('[data-cta]');
  return { kind, name: EVENTS[kind], location: spot ? spot.dataset.cta : 'content' };
}

export function conversionTarget(cfg, kind) {
  const label = cfg.adsConversionLabels && cfg.adsConversionLabels[kind];
  return cfg.adsConversionId && label ? `${cfg.adsConversionId}/${label}` : null;
}

// Google cookies set after consent; removed again when consent is withdrawn.
export function clearGoogleCookies(doc) {
  const host = doc.location ? doc.location.hostname : '';
  const domains = ['', host, '.' + host.split('.').slice(-2).join('.')];
  doc.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (!/^(_ga|_gid|_gcl|_gac|_gat)/.test(name)) return;
    domains.forEach((d) => {
      doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/` + (d ? `; domain=${d}` : '');
    });
  });
}

export function initTracking(doc = document, storage = safeStorage(doc.defaultView || window), cfg = TRACKING) {
  if (!trackingEnabled(cfg)) return { enabled: false };
  const win = doc.defaultView || window;
  const pageCode = (doc.body && doc.body.dataset.page) || 'other';
  let loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;
    win.dataLayer = win.dataLayer || [];
    win.gtag = function gtag() { win.dataLayer.push(arguments); };
    win.gtag('consent', 'default', {
      ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
    win.gtag('consent', 'update', {
      ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied',
    });
    win.gtag('js', new Date());
    const common = { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false };
    if (cfg.ga4MeasurementId) win.gtag('config', cfg.ga4MeasurementId, common);
    if (cfg.adsConversionId) win.gtag('config', cfg.adsConversionId, common);
    // Neutral page view: no URL, no title, no referrer.
    win.gtag('event', 'page_view', {
      page_location: win.location.origin + '/', page_title: pageCode, page_referrer: '', page_code: pageCode,
    });
    const s = doc.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4MeasurementId || cfg.adsConversionId);
    doc.head.appendChild(s);
  }

  function track(hit) {
    if (!loaded || !hit) return;
    win.gtag('event', hit.name, { cta_location: hit.location, page_code: pageCode });
    const target = conversionTarget(cfg, hit.kind);
    if (target) win.gtag('event', 'conversion', { send_to: target });
  }

  doc.addEventListener('click', (e) => track(classifyClick(e.target)));
  doc.addEventListener('pmb:stats-consent', load);
  if (getStatsConsent(storage) === 'granted') load();
  return { enabled: true };
}
