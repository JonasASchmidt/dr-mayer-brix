import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trackingEnabled, classifyClick, conversionTarget, initTracking } from '../assets/js/tracking.js';
import { TRACKING } from '../assets/js/tracking-config.js';
import { getStatsConsent, setStatsConsent } from '../assets/js/dienste.js';
import { renderCookieBannerHTML } from '../assets/js/dienste-leiste.js';

// Minimal element double: matches() knows the selectors used by classifyClick.
function el({ tel = false, booking = false, email = false, cta = null } = {}) {
  const self = {
    matches: (sel) => (sel === '.js-open-321med' ? booking : sel === '.js-email' ? email : false),
    closest(sel) {
      if (sel.startsWith('a[href^="tel:"]')) return tel || booking || email ? self : null;
      if (sel === '[data-cta]') return cta ? { dataset: { cta } } : null;
      return null;
    },
  };
  return self;
}

test('ships switched off: no IDs, nothing loads', () => {
  assert.equal(trackingEnabled(TRACKING), false);
  assert.deepEqual(initTracking({}, {}, TRACKING), { enabled: false });
});

test('clicks map to the three conversion events, with a coarse location only', () => {
  assert.deepEqual(classifyClick(el({ tel: true, cta: 'hero' })), { kind: 'phone', name: 'phone_click', location: 'hero' });
  assert.deepEqual(classifyClick(el({ booking: true, cta: 'sticky' })), { kind: 'booking', name: 'booking_open', location: 'sticky' });
  assert.deepEqual(classifyClick(el({ email: true })), { kind: 'email', name: 'email_click', location: 'content' });
  assert.equal(classifyClick(el()), null);
  assert.equal(classifyClick(null), null);
});

test('Ads conversion target needs both the account ID and the label', () => {
  const cfg = { adsConversionId: 'AW-1', adsConversionLabels: { phone: 'abc', booking: '' } };
  assert.equal(conversionTarget(cfg, 'phone'), 'AW-1/abc');
  assert.equal(conversionTarget(cfg, 'booking'), null);
  assert.equal(conversionTarget({ adsConversionLabels: { phone: 'abc' } }, 'phone'), null);
});

test('statistics consent is its own key and undecided by default', () => {
  const data = {};
  const s = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  assert.equal(getStatsConsent(s), null);
  setStatsConsent(s, 'granted');
  assert.equal(getStatsConsent(s), 'granted');
  data['statistik-consent'] = 'maybe';
  assert.equal(getStatsConsent(s), null);
});

test('banner names the measurement only when it is configured', () => {
  assert.doesNotMatch(renderCookieBannerHTML(false), /Google Analytics/);
  const html = renderCookieBannerHTML(true);
  assert.match(html, /Google Analytics, Google Ads/);
  assert.match(html, /keine Seitenadressen/);
});
