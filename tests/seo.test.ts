import test from "node:test";
import assert from "node:assert/strict";
import { firstText, businessJsonLd, faqJsonLd, organizationJsonLd, serviceJsonLd, visibleFaqs, webPageJsonLd } from "../lib/seo.ts";
import { fallbackPages, fallbackSettings, servicePaths } from "../content/site.ts";
import { hasPlaceholder } from "../lib/site.ts";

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
  assert.ok(faqs.length >= 10, "the answered questions still reach the schema");
  const text = JSON.stringify(faq.sections);
  for (const f of faqs) assert.ok(text.includes(JSON.stringify(f.q).slice(1, -1)), f.q);
  const all = fallbackPages.flatMap((p) => visibleFaqs(p));
  assert.ok(all.every((f) => !/\[/.test(f.q) && !/\[/.test(f.a)), "a question or answer with a placeholder reached the schema");
  assert.ok(text.includes("[What warranty comes with your work?]"), "the placeholder question is still on the page");
});

test("no placeholder reaches the structured data search engines read", () => {
  const strings = (x: unknown): string[] => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === "object" ? Object.values(x).flatMap(strings) : []);
  const all = [
    businessJsonLd(fallbackSettings), organizationJsonLd(fallbackSettings),
    // as components/page/render.tsx builds them
    ...fallbackPages.flatMap((p) => [webPageJsonLd(p, p.seo.description || firstText(p).slice(0, 160)), faqJsonLd(visibleFaqs(p))]),
    ...servicePaths.map((path) => serviceJsonLd(fallbackPages.find((x) => x.path === path)!, fallbackSettings)),
  ];
  for (const s of strings(all)) assert.ok(!hasPlaceholder(s), s);
  assert.equal((businessJsonLd(fallbackSettings) as { email?: string }).email, "nick@homehavenct.com");
  assert.equal((businessJsonLd({ ...fallbackSettings, email: "[email to confirm]" }) as { email?: string }).email, undefined);
});

test("structured data: weekday hours, and the counties and shoreline are areas, not cities", () => {
  const ld = businessJsonLd(fallbackSettings) as { areaServed: { "@type": string; name: string }[]; openingHoursSpecification: { dayOfWeek: string[]; opens: string; closes: string }[] };
  const areas = [{ "@type": "AdministrativeArea", name: "New Haven County" }, { "@type": "AdministrativeArea", name: "Central Shoreline" }];
  assert.deepEqual(ld.areaServed, areas);
  assert.equal(ld.openingHoursSpecification[0].dayOfWeek.length, 5);
  assert.equal(ld.openingHoursSpecification[0].opens, "08:00");
  assert.equal(ld.openingHoursSpecification[0].closes, "18:00");
  for (const path of servicePaths) assert.deepEqual((serviceJsonLd(fallbackPages.find((x) => x.path === path)!, fallbackSettings) as { areaServed: unknown }).areaServed, areas, path);
});
