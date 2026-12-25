# Google-Ads-Optimierung: Bestandsaufnahme, Maßnahmen, offene Punkte

Stand: 2026-12-25. Alle Texte der neuen Seiten sind aus den vorhandenen Praxisinhalten abgeleitet; es wurden keine Leistungen, Qualifikationen oder Praxisinformationen ergänzt.

## Bestandsaufnahme (vorher)

- Eine einzige Seite (`index.html`), kein Suchintentions-Einstieg für HNO Erlangen, Kinder-Hörtest oder AVWS. Die Stichworte steckten nur in eingeklappten Akkordeons.
- Termin-CTA nur als Textlink („Sie erreichen uns am besten über die Online-Rezeption“) im Hero und im Kontaktbereich, nach dem Video. Kein Button, kein Sticky-CTA, kein Termin-Button im Header.
- H1 „Willkommen in unserer Praxis …“ ohne Ort und Zielgruppe; Title ohne „Erlangen“-Bezug zu AVWS/Pädaudiologie.
- Kein Conversion-Tracking. Cookie-Leiste kannte nur Google Maps.
- Markenfarbe #00a2b5 mit weißem Text: Kontrast 3,1:1 (WCAG AA verlangt 4,5:1 für normalen Text).
- Gut: statische Seite, WebP, Video-Facade, Fonts lokal, JSON-LD, Canonical, Sitemap, kein Cookie ohne Einwilligung.

## Umgesetzt (nach Conversion-Potenzial / Aufwand)

1. **CTAs**: Buttons „Online-Termin buchen“ und „Anrufen“ im Hero, im Kontaktbereich, im Header (Desktop) und als Sticky-Leiste (Mobil/Tablet, rechts 5 rem frei für den schwebenden 321med-Button).
2. **Drei Landingpages**: `hno-erlangen.html`, `kinderhoerdiagnostik-erlangen.html`, `avws-diagnostik-erlangen.html`. Je eine H1, eigener Title/Description/Canonical, Breadcrumb, JSON-LD (MedicalWebPage + BreadcrumbList), CTA über dem Falz, Kontakt/Öffnungszeiten, Notfallhinweis, interne Verlinkung untereinander und zur Startseite. Startseite verlinkt über „Häufige Anliegen“ auf alle drei.
3. **Startseite**: H1 „HNO-Praxis in Erlangen für Kinder und Erwachsene“, neuer Title/Description, WebSite-Knoten im JSON-LD, Skip-Link, Font-Preload, `fetchpriority` für das Hero-Bild, Sitemap erweitert.
4. **Tracking-Vorbereitung** (`assets/js/tracking.js`, `tracking-config.js`): ausgeliefert **abgeschaltet** (keine IDs). Siehe unten.
5. **Barrierearmut**: neue Buttons mit 4,9:1-Kontrast (`--color-brand-strong` #007c8c), 48 px Touch-Höhe, sichtbarer Fokus, Skip-Link.
6. Tests: `npm test` (77 grün, inkl. neuer Tracking- und Landingpage-Tests).

## Tracking: Einschalten

Voraussetzungen vorher: Datenschutzerklärung ergänzen (Textbaustein unten, juristisch prüfen lassen), AVV/Einwilligungslage mit Google klären.

1. In Google Ads drei Conversion-Aktionen anlegen: Anruf-Klick, Online-Termin geöffnet, E-Mail-Klick. In GA4 `phone_click`, `booking_open`, `email_click` als Schlüsselereignisse markieren.
2. IDs und Labels in `assets/js/tracking-config.js` eintragen. Erst dann erscheint in der Cookie-Leiste die Frage zur Messung, und erst nach „Alle zulassen“ wird `gtag.js` geladen.
3. Wer bisher nur Google Maps erlaubt hat, wird erneut gefragt (eigener Schlüssel `statistik-consent`).

Datenschutz-Entscheidungen im Code:

- Ohne Einwilligung wird nichts geladen, auch keine „cookielosen Pings“. Folge: Conversions von Nutzern ohne Einwilligung fehlen (kein Consent-Mode-Modeling).
- **Keine URL, kein Seitentitel, kein Referrer** an Google. Jede Seite meldet nur einen neutralen Code (`lp1` = HNO, `lp2` = Kinder-Hörtest, `lp3` = AVWS, `start`, `other`), damit aus der Adresse kein Gesundheitsbezug des Besuchers ableitbar ist.
- Nur drei Events mit den Parametern `cta_location` (hero, sticky, nav, kontakt, content) und `page_code`. Keine Formulardaten, keine Freitexte.
- `ad_personalization` immer verweigert, Google Signals aus: keine Remarketing-Listen auf Basis medizinischer Seiten (Google-Richtlinie für personalisierte Werbung im Gesundheitsbereich).
- Widerruf: Cookie-Button → „Nur Notwendige“ löscht die `_ga*`/`_gcl*`-Cookies und lädt die Seite neu.

Grenze: Ob im 321med-Widget tatsächlich ein Termin gebucht wurde, sieht die Website nicht (Drittanbieter-Widget). Gemessen wird das Öffnen des Widgets. Für echte Buchungen müsste 321med ein Ereignis oder eine Bestätigungsseite liefern.

### Textbaustein Datenschutzerklärung (Entwurf, vor Aktivierung prüfen lassen)

> **Reichweiten- und Conversion-Messung (Google Analytics 4, Google Ads).** Nur wenn Sie im Cookie-Hinweis „Alle zulassen“ wählen, laden wir das Google-Tag der Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland). Wir messen dann, wie oft die Telefonnummer oder die Online-Rezeption angeklickt werden und von welcher Anzeige der Besuch kam. Seitenadressen, Seitentitel und Angaben zu Ihrer Gesundheit werden nicht übertragen; personalisierte Werbung ist deaktiviert. Dabei werden Cookies gesetzt und u. a. Ihre IP-Adresse verarbeitet; eine Übermittlung in die USA ist möglich. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG), die Sie jederzeit über den Cookie-Button widerrufen können.

## Offene Punkte (Entscheidung oder Zuarbeit nötig)

1. **Inhalte freigeben lassen**: Dr. Mayer-Brix sollte die drei Landingpages fachlich lesen (Heilmittelwerbegesetz, Berufsordnung). Besonders: Erklärsatz zu AVWS, „sanft und natürlich“, Zweitmeinung.
2. **Bestehende Aussagen mit HWG-/Google-Policy-Risiko**, bewusst nicht auf die Landingpages übernommen: „In sehr vielen Fällen kann eine Operation vermieden werden“ (Fachartikel), „homöopathische Therapie … guter Mittelweg“ bei ADS/ADHS, IgG-Nahrungsmittelallergie-Diagnostik und Darmflora-Aussagen („bewirkt ständige Infekte“). Für Anzeigentexte und Ziel-URLs diese Aussagen nicht verwenden; auf der Startseite prüfen/entschärfen.
3. **Fehlende Fakten** für bessere Seiten, bitte von der Praxis liefern: Kassen-/Privatpatienten, Ablauf und Dauer des Kinder-Hörtests bzw. der AVWS-Diagnostik, Altersgrenzen, Kosten (IGeL), Anfahrt/Parken/ÖPNV, Barrierefreiheit der Praxis, echte Elternfragen für einen FAQ-Block, Qualifikationen (Facharzt, Zusatzbezeichnungen) mit Wortlaut.
4. **Ankündigungsbanner** (`content/banner.txt`) nennt „ab 1.10. … freitags geschlossen“. Prüfen, ob noch aktuell; er überdeckt mobil den Seitenkopf der Anzeigenziel-Seiten (dort ist Platz reserviert).
5. **321med-Widget**: Der Loader nutzt `document.write` (blockiert das Parsen; Chrome unterdrückt solche Skripte bei langsamen Verbindungen). Position des schwebenden 321med-Buttons konnte nicht geprüft werden (Domain aus der Testumgebung nicht erreichbar): bitte mobil kontrollieren, ob er die Sticky-Leiste überdeckt. Außerdem klären, ob 321med ein Buchungs-Ereignis liefert.
6. **Markenfarbe #00a2b5 mit weißem Text** besteht AA nicht (3,1:1): betrifft Cookie-Leiste, Ankündigungsbanner, Buch-Button, `.uppercase-label` auf Weiß. Designentscheidung nötig (z. B. #007c8c projektweit).
7. **Google Ads außerhalb des Codes**: Konversionsaktionen anlegen, Anzeigengruppen je Landingpage (HNO Erlangen / Kinder-Hörtest, Pädaudiologie / AVWS), Gesundheits-Richtlinien beachten (keine Diagnose-Ansprache à la „Haben Sie AVWS?“), Standort Erlangen + Umland, Anrufzeiten nur Mo–Do. Google-Unternehmensprofil mit denselben Öffnungszeiten pflegen.
8. FAQ-Rich-Results gibt es für Arztpraxen seit 2023 nicht mehr; der vorhandene FAQPage-Block bringt SEO-seitig nichts, schadet aber nicht.
9. Lighthouse/Core-Web-Vitals konnten in der Testumgebung nicht gegen die Live-Seite laufen: nach dem Deploy mit PageSpeed Insights prüfen.
