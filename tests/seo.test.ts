import test from "node:test";
import assert from "node:assert/strict";
import { businessJsonLd, faqJsonLd, organizationJsonLd, visibleFaqs, webPageJsonLd } from "../lib/seo.ts";
import { fallbackPages, fallbackSettings } from "../content/site.ts";

test("business schema: town and ZIP only, no ratings or reviews", () => {
  const ld = businessJsonLd(fallbackSettings) as Record<string, unknown>;
  assert.equal(ld.name, "Home Haven Roofing and Restoration");
  assert.equal(ld.telephone, "+12035073686");
  const addr = ld.address as Record<string, string>;
  assert.equal(addr.addressLocality, "Hamden");
  assert.equal(addr.postalCode, "06518");
  assert.equal(addr.streetAddress, undefined, "never a street address");
  assert.equal(addr.postOfficeBoxNumber, undefined, "the P.O. box is not shown");
});

test("no rating, AggregateRating or Review data anywhere in the structured data", () => {
  const all = [businessJsonLd(fallbackSettings), organizationJsonLd(fallbackSettings), ...fallbackPages.flatMap((p) => [webPageJsonLd(p), faqJsonLd(visibleFaqs(p))])];
  assert.doesNotMatch(JSON.stringify(all), /aggregateRating|"Review"|ratingValue|reviewRating/i);
});

test("business schema services: the five service pages in the menu", () => {
  const ld = businessJsonLd(fallbackSettings) as { hasOfferCatalog: { itemListElement: { itemOffered: { url: string } }[] } };
  assert.deepEqual(ld.hasOfferCatalog.itemListElement.map((o) => o.itemOffered.url.replace("https://www.homehavenct.com", "")), ["/new-page", "/roof-repairs", "/siding", "/new-page-1", "/gutters", "/decks", "/baths-and-showers", "/kitchens"]);
});

test("FAQ schema only from questions that are on the page", () => {
  const faq = fallbackPages.find((p) => p.path === "/faq-1")!;
  const faqs = visibleFaqs(faq);
  assert.ok(faqs.length > 3);
  const text = JSON.stringify(faq.sections);
  for (const f of faqs) assert.ok(text.includes(JSON.stringify(f.q).slice(1, -1)), f.q);
});
