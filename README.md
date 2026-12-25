# HNO-Praxis Dr. Mayer-Brix — Website

Static site (plain HTML/CSS/vanilla JS, no build step). Deployed on Netlify.

## Local development

    python3 -m http.server 4173

Then open http://localhost:4173/.

## Tests

    npm test

## Editing the announcement banner

The whole "CMS" for the mint banner at the top of the site is one plain-text
file: `content/banner.txt`.

- **Empty file → banner is off.** Nothing else to flip — there's no separate
  on/off setting to get wrong.
- **Any text in the file → banner is on**, showing that text. Every line
  becomes its own paragraph with a small gap before the next one — you
  don't need a blank line between lines to get that spacing.
- **`**double asterisks**` → bold/highlighted.** Everything else renders at
  the normal (Medium) weight. Example:
  `**Praxis geschlossen vom 31.8. bis 4.9.**` renders that sentence bold.
- **A line starting with `#` → a comment, never shown on the site.** Use it
  to leave a note for the next person editing the file ("remove after
  4.9."), or to keep old/draft wording around without deleting it — just
  put `#` in front of lines you don't want live yet. If every real line is
  commented out, the banner is off, same as an empty file.
- **Email addresses and phone numbers become links automatically.** Just
  write them as plain text — `mbpraxis@duck.com` or `09131/208899` (also
  `09131 208899`, `+49 9131 208899`, `+49 (0) 91 31 / 20 88 99`). No
  special syntax needed.
- **`[Text](Linkziel)` → a link with its own text.** The target can be a
  web address, an email address or a phone number, e.g.
  `[unsere Website](https://dr-mayer-brix.de/)`,
  `[Schreiben Sie uns](mbpraxis@duck.com)`, `[Rufen Sie an](09131/208899)`.
  Use the special target `online-rezeption` to insert the same
  Online-Rezeption button used elsewhere on the site (opens the booking
  widget, doesn't navigate anywhere): `[Online-Rezeption](online-rezeption)`.
- All banner links are white like the text and turn dark on hover.

To change it (no coding needed):

1. Go to the file on GitHub: `content/banner.txt` in this repo.
2. Click the pencil (✎) icon to edit.
3. Type the new message, or delete everything to turn the banner off.
4. Scroll down and click **"Commit changes"** (committing straight to `main`
   is fine for this file).
5. The site redeploys automatically (GitHub Action "Deploy to Netlify") — the
   live site updates in 1–2 minutes. Progress: the **Actions** tab of the repo.

### Deploy

Production is deployed by `.github/workflows/deploy.yml` on every push to
`main`, using a token — not Netlify's Git integration, which blocks commits
from GitHub users who aren't paid Netlify team members. One-time setup:

1. Netlify: *User settings → Applications → Personal access tokens* → create one.
2. Netlify: *Site configuration → General → Site ID* → copy it.
3. GitHub repo: *Settings → Secrets and variables → Actions* → add
   `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`.
   The Action checks that `NETLIFY_SITE_ID` really is the site `dr-mayer-brix`
   and aborts otherwise (the token works for every site of the account).

Netlify's own Git build of `main` keeps running in parallel (it can't be
switched off per branch without also losing Deploy Previews). For commits by
non-team-members it shows "blocked" — harmless, the Action deploys anyway.

What "blocked" means and how to deal with it:

- Netlify holds its own Git build for commits from GitHub users who aren't
  Netlify team members and waits for an owner to approve it. That build never
  starts; the live site is updated by the Action regardless.
- **Never approve an old blocked deploy.** It would publish the state of that
  older commit and could overwrite newer changes. Ignore the entry (or cancel
  it, if Netlify offers that).
- Netlify may send a "deploy request" mail per blocked commit. Ignore it or
  turn it off under *Site configuration → Notifications*.
- To remove the block completely, stop Netlify's own builds (*Site
  configuration → Build & deploy → Build settings → Stop builds*; wording may
  differ). The Action keeps deploying because it uses a token. Downside: Deploy
  Previews for pull requests stop too, so this is currently not done.

No `enabled` flag, no JSON syntax (quotes/commas) to break by accident.
(A fuller CMS — Decap, with a proper editing form at `/admin` — is possible
later if this ever needs more than one text field, but needs Netlify
Identity turned on in the dashboard first; this plain-text approach needs
nothing extra to work today.)

## Google Ads / Landingpages / Tracking

Landingpages `hno-erlangen.html`, `kinderhoerdiagnostik-erlangen.html`,
`avws-diagnostik-erlangen.html` (flat files, no build step). Conversion
tracking (GA4 + Google Ads) is shipped switched off: IDs go into
`assets/js/tracking-config.js`. Background, privacy decisions, switch-on steps
and open points: `docs/google-ads-optimierung.md`.

## Cookie notice / external services

The site sets no cookies of its own. A sticky bar at the bottom (plus the
floating cookie button bottom left, which reopens it) asks about Google Maps
only: "Alle zulassen" loads the map iframes, "Nur Notwendige" keeps
placeholders. The 321med Online-Rezeption always loads (it is the main contact
channel and asks for its own consent). The choice lives in `localStorage`
(`external-services-consent`); to see the bar again, run
`localStorage.removeItem('external-services-consent')` in the browser console
and reload. Vimeo only loads after clicking play.

`assets/js/main.js` loads each feature as its own module (`import()`), so one
file blocked by a content blocker disables only that feature, not the page.
Every init step runs on its own (one failing step
can't take the others down), and storage access never throws. The announcement
banner (`content/banner.txt`) floats over header and video (Figma overlay). After
the visitor has scrolled down about a third of the viewport height, or clicks
a nav item, it folds into one line (first words, ellipsis) with an
open-chevron instead of the x. A click anywhere on the folded card opens it
(x back); only the x dismisses it for this page view. Back at the very top it
opens by itself again (unless dismissed). While the mobile menu is open it is
hidden.

Diagnosis on a phone: open any page with `?debug` (e.g. `index.html?debug`);
a box lists whether main.js started, failed features, which of the site's
files the browser refuses to load (blockers), script errors, widget and
storage status.

Mobile tap check (Chromium emulation of phones, tablet and desktop, incl.
blocked storage and a hanging/failing vendor script; WebKit is not covered):
`PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## Deployment

Hosted on Netlify; `main` is deployed by the GitHub Action (see "Deploy" above). There is no contact form on the
site — visitors reach the practice by phone, via the 321med Online-Rezeption
floating widget, or via the `mailto:` link in the footer.
