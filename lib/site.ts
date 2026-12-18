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
