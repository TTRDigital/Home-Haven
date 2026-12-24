/** Site-wide constants and helpers (no server-only imports so client components can use it). */
export const PRODUCTION_HOST = "www.homehavenct.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || `https://${PRODUCTION_HOST}`).replace(/\/$/, "");

/** Addresses have no trailing slash, as on the live site; the home page is the bare domain. */
export const absUrl = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`);

export function telHref(e164: string) {
  return `tel:${e164.replace(/[^+\d]/g, "")}`;
}

/** A [placeholder] that Home Haven still has to fill or confirm, as opposed to a [link](/address). */
export const hasPlaceholder = (text?: string) => /\[[^\][]+\](?!\()/.test(text || "");

/** Plain text from Portable Text, for descriptions. */
export function plainText(blocks?: { _type: string; children?: { text?: string }[] }[]): string {
  return (blocks || [])
    .filter((b) => b._type === "block")
    .map((b) => (b.children || []).map((c) => c.text || "").join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Base address for the sitemap: the host being served on a *.vercel.app preview, otherwise the real domain. */
export function baseFor(req: Request) {
  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || new URL(req.url).host).split(",")[0].trim().toLowerCase();
  return /^[a-z0-9-]+\.vercel\.app$/.test(host) ? `https://${host}` : SITE_URL;
}

/** Opening hours as plain words, e.g. "Monday through Friday, 8am to 6pm". */
export function hoursText(hours: { days: string[]; opens: string; closes: string }[]): string[] {
  const t = (v: string) => { const [h, m] = v.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`; };
  return hours.map((h) => `${h.days.length > 1 ? `${h.days[0]} through ${h.days[h.days.length - 1]}` : h.days[0]}, ${t(h.opens)} to ${t(h.closes)}`);
}

/** The offers to show: only those switched on, so that one still waiting for its terms never reaches a page. */
export function activeOffers<T extends { active?: boolean }>(offers?: T[]): T[] {
  return (offers || []).filter((o) => o.active === true);
}
