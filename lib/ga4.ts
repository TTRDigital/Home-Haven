/**
 * GA4 events sent the way the live site sends them (a gtag "event" command on the dataLayer, sent to the site's
 * GA4 property, which Google Tag Manager loads): phone_call_click on a tap-to-call link and generate_lead when a
 * quote form is sent. The live site has no GA4 yet: the ID comes from NEXT_PUBLIC_GA4_ID when there is one.
 */
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID?.trim() || "";

type Win = Window & { dataLayer?: unknown[] };

export function ga4Event(name: string, params: Record<string, string> = {}) {
  try {
    const w = window as Win;
    w.dataLayer = w.dataLayer || [];
    // gtag() pushes its arguments object, not an array; GTM's GA4 tag reads it the same way
    const gtag: (...args: unknown[]) => void = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    gtag("event", name, GA4_ID ? { ...params, send_to: GA4_ID } : params);
  } catch {
    /* never break the page for analytics */
  }
}
