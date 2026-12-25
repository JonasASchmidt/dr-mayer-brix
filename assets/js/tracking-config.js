// assets/js/tracking-config.js
//
// The only place to switch on Google Analytics 4 / Google Ads measurement.
// While all IDs are empty (as now) NOTHING is loaded, no consent question
// about statistics is shown and the site behaves exactly as before.
//
// Fill in (see docs/tracking-setup.md before doing so — the privacy policy
// has to be extended first):
//   ga4MeasurementId   'G-XXXXXXXXXX'  (GA4 data stream)
//   adsConversionId    'AW-XXXXXXXXX'  (Google Ads account tag)
//   adsConversionLabels  one conversion label per action, from the three
//                        conversion actions created in Google Ads.
export const TRACKING = {
  ga4MeasurementId: '',
  adsConversionId: '',
  adsConversionLabels: {
    phone: '',    // click on a tel: link
    booking: '',  // click that opens the Online-Rezeption (321med)
    email: '',    // click on the e-mail link
  },
};
