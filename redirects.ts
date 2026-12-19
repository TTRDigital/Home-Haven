/**
 * The live site's addresses that move to the new page map (each one hop, permanent), so links and
 * search rankings carry over. /about keeps its address.
 * - /home was a second copy of the home page.
 * - /services, the shop and the cart were empty Squarespace pages.
 */
export type Redirect = { source: string; destination: string; permanent: true; has?: { type: "host"; value: string }[] };

const to = (source: string, destination: string): Redirect => ({ source, destination, permanent: true });

export const redirects: Redirect[] = [
  to("/home", "/"),
  to("/new-page", "/roof-replacement-hamden-ct"),
  to("/services", "/roof-replacement-hamden-ct"),
  to("/siding", "/siding-replacement-hamden-ct"),
  to("/new-page-1", "/window-replacement-hamden-ct"),
  to("/decks", "/deck-builder-hamden-ct"),
  to("/baths-and-showers", "/bathroom-remodeling-hamden-ct"),
  to("/faq-1", "/faq"),
  to("/contact-5", "/contact"),
  to("/store", "/free-estimate"),
  to("/store/p/:slug*", "/free-estimate"),
  to("/cart", "/free-estimate"),
];

/**
 * Everything next.config.ts returns, in order (the first match wins). On the bare domain an old address
 * goes straight to its new page on www, and any other address to the same path on www; on www the moves
 * above apply. So every old address reaches its page in one hop, from either host.
 */
export function siteRedirects(productionHost: string, apexHost: string): Redirect[] {
  const has = [{ type: "host" as const, value: apexHost }];
  const www = (path: string) => `https://${productionHost}${path}`;
  return [
    ...redirects.map((r) => ({ ...r, has, destination: www(r.destination) })),
    { ...to("/:path*", www("/:path*")), has },
    ...redirects,
  ];
}
