// assets/js/consent.js
//
// Consent for Google Maps (360° tour, map iframes), stored in localStorage
// (one key, no cookie):
//   'essential' - "Nur Notwendige": no Google Maps
//   'all'       - "Alle zulassen": Google Maps
//   absent      - not decided yet: no Google Maps
// The 321med Online-Rezeption is not part of this: it always loads (see
// rezeption-loader.js). ('granted' is the value of earlier previews and
// counts as 'all'.)
export const CONSENT_KEY = 'external-services-consent';

// window.localStorage itself can throw (Safari with all cookies blocked, some
// in-app browsers) — reading the property is enough. Falls back to a
// per-page-view memory, so the choice still works until the next reload and
// nothing else on the page is affected.
export function safeStorage(win = window) {
  try {
    const storage = win.localStorage;
    storage.getItem(CONSENT_KEY);
    return storage;
  } catch {
    const memory = new Map();
    return {
      getItem: (key) => (memory.has(key) ? memory.get(key) : null),
      setItem: (key, value) => { memory.set(key, String(value)); },
    };
  }
}

export function getConsent(storage) {
  try {
    const value = storage.getItem(CONSENT_KEY);
    if (value === 'essential') return 'essential';
    return value === 'all' || value === 'granted' ? 'all' : null;
  } catch {
    return null;
  }
}

export function setConsent(storage, value) {
  try {
    storage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked: the choice only lasts for this page view.
  }
}

// Separate consent for statistics / conversion measurement (GA4, Google Ads).
// Own key so that people who earlier allowed only Google Maps are asked again
// instead of being treated as having agreed to measurement.
export const STATS_KEY = 'statistik-consent';

export function getStatsConsent(storage) {
  try {
    const value = storage.getItem(STATS_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function setStatsConsent(storage, value) {
  try {
    storage.setItem(STATS_KEY, value);
  } catch {
    // Storage blocked: the choice only lasts for this page view.
  }
}

// Replaces every consent placeholder ([data-embed-src]) with its real iframe.
export function activateEmbeds(root) {
  root.querySelectorAll('[data-embed-src]').forEach((frame) => {
    const iframe = (root.ownerDocument || root).createElement('iframe');
    iframe.src = frame.dataset.embedSrc;
    iframe.title = frame.dataset.embedTitle || '';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    frame.removeAttribute('data-embed-src');
    frame.replaceChildren(iframe);
  });
}
