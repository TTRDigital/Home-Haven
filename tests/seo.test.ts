import test from "node:test";
import assert from "node:assert/strict";
import { businessJsonLd, faqJsonLd, organizationJsonLd, serviceJsonLd, visibleFaqs, webPageJsonLd } from "../lib/seo.ts";
import { fallbackPages, fallbackSettings, servicePaths } from "../content/site.ts";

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

test("business schema services: the seven trade pages in the menu", () => {
  const ld = businessJsonLd(fallbackSettings) as { hasOfferCatalog: { itemListElement: { itemOffered: { url: string } }[] } };
  assert.deepEqual(ld.hasOfferCatalog.itemListElement.map((o) => o.itemOffered.url.replace("https://www.homehavenct.com", "")), [
    "/roof-replacement-hamden-ct", "/roof-repair-hamden-ct", "/storm-damage-roof-repair-hamden-ct", "/siding-replacement-hamden-ct",
    "/window-replacement-hamden-ct", "/deck-builder-hamden-ct", "/bathroom-remodeling-hamden-ct",
  ]);
});

test("each trade page's Service schema is named by its H1 and offered by the business", () => {
  for (const path of servicePaths) {
    const p = fallbackPages.find((x) => x.path === path)!;
    const ld = serviceJsonLd(p, fallbackSettings) as { name: string; provider: { "@id": string } };
    assert.match(ld.name, / in Hamden, CT$/, path);
    assert.equal(ld.provider["@id"], "https://www.homehavenct.com/#business");
  }
});

test("FAQ schema only from questions that are on the page, never a placeholder question", () => {
  const faq = fallbackPages.find((p) => p.path === "/faq")!;
  const faqs = visibleFaqs(faq);
  assert.ok(faqs.length > 15);
  const text = JSON.stringify(faq.sections);
  for (const f of faqs) assert.ok(text.includes(JSON.stringify(f.q).slice(1, -1)), f.q);
  const all = fallbackPages.flatMap((p) => visibleFaqs(p));
  assert.ok(all.every((f) => !f.q.startsWith("[")));
  assert.ok(text.includes("[Do you offer financing?]"), "the placeholder question is still on the page");
});
