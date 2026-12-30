import test from "node:test";
import { NEW_SERVICES, TOWNS, townPath } from "../content/updates.ts";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fallbackPages, fallbackSettings } from "../content/site.ts";
import { redirects } from "../redirects.ts";

const paths = new Set(fallbackPages.map((p) => p.path));

/** Every address the live site (homehavenct.com) serves must exist with its exact URL. */
const REQUIRED = "/ /about /new-page /siding /new-page-1 /decks /baths-and-showers /faq-1 /contact-5".split(" ");

test("every live address exists, lowercase with no trailing slash", () => {
  for (const p of REQUIRED) assert.ok(paths.has(p), `missing ${p}`);
  for (const p of paths) assert.match(p, /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/, p);
  // plus one roofing page per town
  assert.equal(paths.size, REQUIRED.length + TOWNS.length + NEW_SERVICES.length);
  for (const s of NEW_SERVICES) assert.ok(paths.has(s.path), `missing ${s.path}`);
  for (const t of TOWNS) assert.ok(paths.has(townPath(t)), `missing ${t}`);
});

test("exactly one H1 per page, and it is the page's first heading", () => {
  for (const p of fallbackPages) {
    const hs = p.sections.flatMap((s) => s.atoms).filter((a) => a._type === "hdg");
    assert.equal(hs.filter((a) => a.level === 1).length, 1, `${p.path} H1 count`);
    assert.equal(hs[0].level, 1, `${p.path} first heading`);
  }
});

test("live titles and descriptions are kept, canonical on the www host", () => {
  for (const p of fallbackPages) {
    assert.ok(p.seo.title && p.seo.description, p.path);
    assert.equal(p.seo.canonical, `https://www.homehavenct.com${p.path === "/" ? "" : p.path}`, p.path);
  }
});

test("no street address or P.O. box, no rating stars, one phone number", () => {
  const all = JSON.stringify({ fallbackPages, fallbackSettings });
  assert.doesNotMatch(all, /P\.?\s?O\.?\s?Box|185303/i);
  assert.doesNotMatch(all, /★|aggregateRating/);
  const tels = all.match(/tel:[^"]+/g) || [];
  assert.ok(tels.length > 0);
  for (const t of tels) assert.equal(t, "tel:+12035073686");
  assert.equal(fallbackSettings.phone, "(203) 507-3686");
});

test("every picture is a file in the project with alt text", () => {
  for (const p of fallbackPages) {
    const imgs = [p.heroImage, ...p.sections.flatMap((s) => s.atoms.flatMap((a) => (a._type === "img" ? [a.image] : [])))].filter(Boolean);
    for (const im of imgs) {
      assert.ok(existsSync(new URL(`../public${im!.src}`, import.meta.url)), `${p.path}: ${im!.src}`);
      assert.ok(im!.alt.trim().length > 8, `${p.path}: alt for ${im!.src}`);
    }
  }
});

test("menu and footer links point at live pages", () => {
  const links = [...fallbackSettings.headerNav, ...fallbackSettings.headerNav.flatMap((n) => n.children || []), ...fallbackSettings.footerNav];
  for (const l of links) assert.ok(paths.has(l.href), `${l.label} -> ${l.href}`);
  for (const p of fallbackPages) for (const a of p.sections.flatMap((s) => s.atoms)) if (a._type === "btn" && a.href?.startsWith("/")) assert.ok(paths.has(a.href.split("#")[0]), `${p.path}: ${a.href}`);
});

test("redirects: one hop, never away from a live page, always to a live page", () => {
  for (const r of redirects) {
    assert.ok(!paths.has(r.source), `live page redirected: ${r.source}`);
    assert.ok(paths.has(r.destination), `${r.source} -> ${r.destination} is not a live page`);
    assert.ok(!redirects.some((x) => x.source === r.destination), `chain at ${r.source}`);
  }
  for (const old of ["/home", "/services", "/store", "/cart"]) assert.ok(redirects.some((r) => r.source === old), old);
});

test("every form on a page is a known form", () => {
  const keys = new Set(fallbackSettings.forms.map((f) => f.formKey));
  for (const p of fallbackPages) for (const a of p.sections.flatMap((s) => s.atoms)) if (a._type === "form") assert.ok(keys.has(a.formKey), `${p.path}: ${a.formKey}`);
});
