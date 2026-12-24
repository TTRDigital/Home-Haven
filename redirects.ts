/**
 * Old addresses that move (each one hop, permanent). Every other live address keeps its exact URL.
 * - /home was a second copy of the home page.
 * - /services, the shop and the cart were empty Squarespace pages: they go to the first service page.
 */
export type Redirect = { source: string; destination: string; permanent: true };

const to = (source: string, destination: string): Redirect => ({ source, destination, permanent: true });

export const redirects: Redirect[] = [
  to("/home", "/"),
  to("/services", "/new-page"),
  to("/store", "/new-page"),
  to("/store/p/:slug*", "/new-page"),
  to("/cart", "/new-page"),
  // The site is roofing only: the other service pages go to the home page
  to("/baths-and-showers", "/"),
  to("/siding", "/"),
  to("/new-page-1", "/"),
  to("/decks", "/"),
];
