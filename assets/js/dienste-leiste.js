// assets/js/dienste-leiste.js
//
// Sticky bottom consent bar (see consent.js). The Online-Rezeption is the
// practice's main way to be reached and asks for its own data-processing
// consent inside the widget, so it always loads (rezeption-loader.js); the
// bar only decides about Google Maps ("Alle zulassen" vs. "Nur Notwendige").
// The floating cookie button (bottom left) reopens the bar at any time, e.g.
// to withdraw the Maps consent.
import { getConsent, setConsent, getStatsConsent, setStatsConsent, activateEmbeds, safeStorage } from './dienste.js';
import { TRACKING } from './tracking-config.js';
import { trackingEnabled, clearGoogleCookies } from './tracking.js';

export function renderCookieBannerHTML(withStats = false) {
  return '<div class="dienste-leiste__inner">'
    + '<p class="dienste-leiste__text">Karten und der 360°-Rundgang laden von Google Maps und übertragen dabei Daten. '
    + (withStats
      ? 'Mit „Alle zulassen“ erlauben Sie außerdem die anonymisierte Reichweiten- und Conversion-Messung (Google Analytics, Google Ads); es werden keine Seitenadressen und keine Gesundheitsangaben übertragen. '
      : '')
    + 'Die Online-Rezeption (321med) lädt immer. '
    + '<a href="datenschutz.html#cookies">Datenschutz</a></p>'
    + '<div class="dienste-leiste__actions">'
    + '<button type="button" class="dienste-leiste__btn" data-auswahl="essential">Nur Notwendige</button>'
    + '<button type="button" class="dienste-leiste__btn" data-auswahl="all">Alle zulassen</button>'
    + '</div></div>';
}

// Lucide "cookie" icon (same icon family as the site's other 24px icons).
const COOKIE_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
  + 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
  + '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/>'
  + '<path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>';

// Shows the bar until a choice exists; "Alle zulassen" activates the Maps
// embeds. Taking Maps back needs a reload (loaded iframes can't be unloaded).
export function initCookieBanner(doc = document, storage = safeStorage(doc.defaultView || window)) {
  const stats = trackingEnabled(TRACKING);
  const state = { consent: getConsent(storage), stats: stats ? getStatsConsent(storage) : 'denied' };
  let bar = null;

  const fab = doc.createElement('button');
  fab.type = 'button';
  fab.className = 'dienste-knopf';
  fab.setAttribute('aria-label', 'Cookie-Einstellungen');
  fab.title = 'Cookie-Einstellungen';
  fab.innerHTML = COOKIE_ICON;
  doc.body.appendChild(fab);

  function choose(level) {
    const before = state.consent;
    const statsBefore = state.stats;
    setConsent(storage, level);
    state.consent = level;
    if (stats) {
      state.stats = level === 'all' ? 'granted' : 'denied';
      setStatsConsent(storage, state.stats);
      if (state.stats === 'granted') doc.dispatchEvent(new doc.defaultView.CustomEvent('pmb:stats-consent'));
      else if (statsBefore === 'granted') { clearGoogleCookies(doc); doc.defaultView.location.reload(); return; }
    }
    if (bar) bar.remove();
    bar = null;
    fab.hidden = false;
    if (level === 'all') activateEmbeds(doc);
    else if (before === 'all') doc.defaultView.location.reload();
  }

  function show() {
    if (bar) return;
    bar = doc.createElement('div');
    bar.className = 'dienste-leiste';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Einwilligung zu externen Diensten');
    bar.innerHTML = renderCookieBannerHTML(stats);
    bar.querySelectorAll('[data-auswahl]').forEach((btn) => {
      btn.addEventListener('click', () => choose(btn.dataset.auswahl));
    });
    doc.body.appendChild(bar);
    fab.hidden = true;
  }

  // The "Google Maps laden" buttons inside the embed placeholders.
  // They allow Google Maps only — never the statistics, which keep their own
  // (still open) question in the bar.
  function allowMapsOnly() {
    setConsent(storage, 'all');
    state.consent = 'all';
    activateEmbeds(doc);
    if (state.stats !== null && bar) { bar.remove(); bar = null; fab.hidden = false; }
  }
  doc.querySelectorAll('.js-embed-laden').forEach((btn) => btn.addEventListener('click', allowMapsOnly));
  fab.addEventListener('click', show);

  if (state.consent === 'all') activateEmbeds(doc);
  if (state.consent === null || state.stats === null) show();
}
