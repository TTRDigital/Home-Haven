/**
 * The live site's addresses that move to the new page map (each one hop, permanent), so links and
 * search rankings carry over. /about keeps its address.
 * - /home was a second copy of the home page.
 * - /services, the shop and the cart were empty Squarespace pages.
 */
export type Redirect = { source: string; destination: string; permanent: true };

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
