import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fallbackPages, fallbackSettings } from "../content/site.ts";
import { redirects, siteRedirects, type Redirect } from "../redirects.ts";
import { HOURS } from "../content/pages/build.ts";
import { activeOffers, hoursText } from "../lib/site.ts";
import type { Page } from "../lib/types.ts";

const paths = new Set(fallbackPages.map((p) => p.path));
const atoms = (p: Page) => p.sections.flatMap((s) => s.atoms);

/** The launch pages of the new page map (TTR's checked copy, Dec 18, 2026). */
const LAUNCH = [
  "/", "/roof-replacement-hamden-ct", "/roof-repair-hamden-ct", "/storm-damage-roof-repair-hamden-ct", "/siding-replacement-hamden-ct",
  "/window-replacement-hamden-ct", "/deck-builder-hamden-ct", "/bathroom-remodeling-hamden-ct", "/service-areas", "/about", "/faq",
  "/contact", "/free-estimate", "/privacy-policy", "/terms",
];
/** Pages the copy holds from launch: nothing may link to them until they are built. */
const HELD = [/^\/fire-water-damage-(restoration|repair)/, /^\/our-work/, /^\/roofing-contractor-/];
/** Every address the live site (homehavenct.com) serves. Each one is a page or moves to one. */
const LIVE = "/ /about /new-page /siding /new-page-1 /decks /baths-and-showers /faq-1 /contact-5 /home /services /store /cart".split(" ");

test("the launch pages exist, lowercase with no trailing slash, and no held page is built", () => {
  assert.deepEqual([...paths].sort(), [...LAUNCH].sort());
  for (const p of paths) assert.match(p, /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/, p);
  for (const p of paths) for (const h of HELD) assert.doesNotMatch(p, h);
});

test("every live address is a page or moves to one in a single hop", () => {
  for (const old of LIVE) {
    if (paths.has(old)) continue;
    const r = redirects.find((x) => x.source === old);
    assert.ok(r, `${old} neither a page nor redirected`);
    assert.ok(paths.has(r.destination), `${old} -> ${r.destination}`);
  }
});

/** Every link on a page: rich text links, buttons and boxes. */
function links(p: Page): string[] {
  const out: string[] = [];
  const rich = (body?: unknown) => { for (const b of (body as { markDefs?: { href?: string }[] }[]) || []) for (const d of b.markDefs || []) if (d.href) out.push(d.href); };
  for (const a of atoms(p)) {
    if (a._type === "rt") rich(a.body);
    if (a._type === "list") a.items.forEach((i) => { rich(i.body); if (i.href) out.push(i.href); });
    if (a._type === "faq") a.items.forEach((i) => rich(i.answer));
    if (a._type === "box") { rich(a.body); if (a.href) out.push(a.href); }
    if (a._type === "btn" && a.href) out.push(a.href);
  }
  return out;
}

test("every link inside the site goes to a launch page, never to a held page or an old address", () => {
  const forms = fallbackSettings.forms.flatMap((f) => [f.note || "", ...f.fields.map((x) => x.text || "")]).join(" ");
  const inForms = [...forms.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);
  for (const p of fallbackPages)
    for (const href of [...links(p), ...inForms]) {
      if (/^(tel|mailto):/.test(href)) continue;
      assert.ok(href.startsWith("/"), `${p.path}: ${href} leaves the site`);
      assert.ok(paths.has(href.split("#")[0]), `${p.path}: ${href} is not a launch page`);
    }
});

test("placeholders stay visible: brackets are kept and marked, never filled", () => {
  let marked = 0;
  for (const p of fallbackPages)
    for (const b of atoms(p).flatMap((a) => (a._type === "rt" ? a.body : a._type === "list" ? a.items.flatMap((i) => i.body) : a._type === "faq" ? a.items.flatMap((i) => i.answer) : a._type === "box" ? a.body || [] : [])) as { children?: { text: string; marks: string[] }[] }[])
      for (const c of b.children || []) {
        if (c.marks.includes("todo")) { marked++; assert.match(c.text, /^\[[^\][]+\]$/, c.text); }
        else assert.doesNotMatch(c.text, /[[\]]/, `${p.path}: unmarked bracket in "${c.text}"`);
      }
  assert.ok(marked > 50, `only ${marked} placeholders`);
});

test("the privacy policy and terms are public but kept out of search", () => {
  for (const path of ["/privacy-policy", "/terms"]) assert.match(fallbackPages.find((p) => p.path === path)!.seo.robots || "", /noindex/);
  for (const p of fallbackPages) if (!["/privacy-policy", "/terms"].includes(p.path)) assert.equal(p.seo.robots, undefined, p.path);
});

test("exactly one H1 per page, and it is the page's first heading", () => {
  for (const p of fallbackPages) {
    const hs = p.sections.flatMap((s) => s.atoms).filter((a) => a._type === "hdg");
    assert.equal(hs.filter((a) => a.level === 1).length, 1, `${p.path} H1 count`);
    assert.equal(hs[0].level, 1, `${p.path} first heading`);
  }
});

test("every page has its title and description, canonical on the www host", () => {
  for (const p of fallbackPages) {
    assert.ok(p.seo.title && p.seo.description, p.path);
    assert.ok(p.seo.title.length >= 30 && p.seo.title.length <= 70, `${p.path} title ${p.seo.title.length}`);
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
  for (const old of ["/home", "/services", "/store", "/cart", "/new-page", "/siding", "/new-page-1", "/decks", "/baths-and-showers", "/faq-1", "/contact-5"]) assert.ok(redirects.some((r) => r.source === old), old);
});

/** Where a request ends up after one redirect, matching the rules in order as Next.js does (`:x*` matches the rest of the path). */
function follow(rules: Redirect[], host: string, path: string): string | undefined {
  for (const r of rules) {
    if (r.has && !r.has.some((h) => h.value === host)) continue;
    const re = new RegExp(`^${r.source.replace(/\/:(\w+)\*/g, "(?<$1>(?:/.*)?)")}$`);
    const m = path.match(re);
    if (m) return r.destination.replace(/\/:(\w+)\*/g, (_, k: string) => m.groups?.[k] || "") || "/";
  }
}

test("on the bare domain, every live address reaches its page on www in one hop", () => {
  const rules = siteRedirects("www.homehavenct.com", "homehavenct.com");
  for (const old of [...LIVE, "/store/p/some-product"]) {
    const to = follow(rules, "homehavenct.com", old);
    assert.ok(to?.startsWith("https://www.homehavenct.com/"), `${old} -> ${to}`);
    const path = to!.replace("https://www.homehavenct.com", "").replace(/(.)\/$/, "$1");
    assert.ok(paths.has(path), `${old} -> ${to} is not a live page`);
    assert.equal(follow(rules, "www.homehavenct.com", path), undefined, `${old} -> ${path} redirects again`);
  }
  assert.equal(follow(rules, "homehavenct.com", "/anything/else"), "https://www.homehavenct.com/anything/else");
  for (const old of LIVE) if (!paths.has(old)) assert.equal(follow(rules, "www.homehavenct.com", old), follow(redirects, "www.homehavenct.com", old));
});

test("every form on a page is a known form", () => {
  const keys = new Set(fallbackSettings.forms.map((f) => f.formKey));
  for (const p of fallbackPages) for (const a of p.sections.flatMap((s) => s.atoms)) if (a._type === "form") assert.ok(keys.has(a.formKey), `${p.path}: ${a.formKey}`);
});

test("hours, area and both emails: the pages say the same as the settings", () => {
  const text = (path: string) => JSON.stringify(fallbackPages.find((p) => p.path === path));
  assert.deepEqual(hoursText(fallbackSettings.hours), [HOURS]);
  for (const path of ["/contact", "/free-estimate"]) assert.ok(text(path).includes(HOURS), path);
  for (const path of ["/contact", "/privacy-policy", "/terms"]) for (const e of [fallbackSettings.email, fallbackSettings.email2]) assert.ok(text(path).includes(`mailto:${e}`), `${path}: ${e}`);
  assert.ok(fallbackSettings.areaServed.length > 0);
  for (const path of ["/", "/faq", "/contact", "/about", "/service-areas", "/roof-replacement-hamden-ct", "/roof-repair-hamden-ct", "/storm-damage-roof-repair-hamden-ct", "/siding-replacement-hamden-ct", "/window-replacement-hamden-ct", "/deck-builder-hamden-ct", "/bathroom-remodeling-hamden-ct"])
    for (const a of fallbackSettings.areaServed) assert.ok(text(path).includes(a), `${path}: ${a}`);
});

test("an offer shows only once it is switched on, and no page's own words carry one", () => {
  assert.ok(fallbackSettings.offers!.length === 2, "both offers are kept in the settings");
  assert.deepEqual(activeOffers(fallbackSettings.offers), [], "none shows until its terms are in");
  const [first, second] = fallbackSettings.offers!;
  assert.deepEqual(activeOffers([first, { ...second, active: true }]).map((o) => o.title), [second.title]);
  assert.deepEqual(activeOffers(undefined), []);
  assert.doesNotMatch(JSON.stringify(fallbackPages), /% off|\$\d/);
});

test("GAF certification never goes without the note that its level is still open", () => {
  const all = JSON.stringify({ fallbackPages, fallbackSettings });
  assert.doesNotMatch(all, /Master Elite|Certified Plus|President.s Club/i);
  const count = (part: string) => all.split(part).length - 1;
  assert.ok(count("GAF certified") > 0);
  assert.equal(count("GAF certified"), count("[exact level]"));
});
