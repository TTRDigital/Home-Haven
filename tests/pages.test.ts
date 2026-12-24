import test from "node:test";
import assert from "node:assert/strict";
import { AREA } from "../content/pages/build.ts";
import { addedPages } from "../content/pages/index.ts";
import { fallbackPages, fallbackSettings } from "../content/site.ts";
import { firstText, isNoindex, visibleFaqs } from "../lib/seo.ts";
import { hasPlaceholder } from "../lib/site.ts";
import type { Page } from "../lib/types.ts";

const paths = new Set(fallbackPages.map((p) => p.path));
const atoms = (p: Page) => p.sections.flatMap((s) => s.atoms);
type Block = { children: { text: string; marks: string[] }[]; markDefs: { href: string }[] };
/** Every paragraph, list row, step and answer of a page. */
const blocks = (p: Page) => atoms(p).flatMap((a) => (a._type === "rt" ? a.body : a._type === "list" ? a.items.flatMap((i) => i.body) : a._type === "faq" ? a.items.flatMap((i) => i.answer) : a._type === "box" ? a.body || [] : [])) as unknown as Block[];

test("the added pages: roof repair, storm damage, privacy policy and terms, each linked in the footer", () => {
  assert.deepEqual(addedPages.map((p) => p.path), ["/roof-repair-hamden-ct", "/storm-damage-roof-repair-hamden-ct", "/privacy-policy", "/terms"]);
  for (const p of addedPages) assert.ok(fallbackSettings.footerNav.some((n) => n.href === p.path), p.path);
});

test("the added pages name no service that the roofing-only site dropped", () => {
  for (const p of addedPages) assert.doesNotMatch(JSON.stringify([p.title, p.seo, p.sections]), /\bsiding\b|\bwindows?\b|\bdecks?\b|decking|bath|shower|remodel|fire and water|restore homes/i, p.path);
});

test("every link on the added pages goes to a page of this site", () => {
  for (const p of addedPages)
    for (const href of blocks(p).flatMap((b) => b.markDefs.map((d) => d.href)))
      if (!/^(tel|mailto):/.test(href)) assert.ok(paths.has(href), `${p.path}: ${href}`);
});

test("placeholders stay visible: brackets are kept and marked, never filled", () => {
  for (const p of addedPages) {
    let marked = 0;
    for (const c of blocks(p).flatMap((b) => b.children))
      if (c.marks.includes("todo")) { marked++; assert.match(c.text, /^\[[^\][]+\]$/, c.text); }
      else assert.doesNotMatch(c.text, /[[\]]/, `${p.path}: unmarked bracket in "${c.text}"`);
    assert.ok(marked > 0, p.path);
  }
});

test("no placeholder reaches the titles, descriptions or FAQ data search engines read", () => {
  for (const p of fallbackPages) {
    for (const t of [p.seo.title, p.seo.description, firstText(p)]) assert.ok(!hasPlaceholder(t) || isNoindex(p), `${p.path}: ${t}`);
    for (const f of visibleFaqs(p)) assert.ok(!hasPlaceholder(f.q + f.a), `${p.path}: ${f.q}`);
  }
  assert.equal(visibleFaqs(addedPages[0]).length, 4, "the answered questions still reach it");
});

test("only the privacy policy and terms are kept out of search", () => {
  assert.deepEqual(fallbackPages.filter(isNoindex).map((p) => p.path), ["/privacy-policy", "/terms"]);
});

test("the added pages say the same area and emails as the settings", () => {
  for (const a of fallbackSettings.areaServed) assert.ok(AREA.includes(a), a);
  for (const p of addedPages.slice(2)) for (const e of [fallbackSettings.email, fallbackSettings.email2]) assert.ok(JSON.stringify(p).includes(`mailto:${e}`), `${p.path}: ${e}`);
});
