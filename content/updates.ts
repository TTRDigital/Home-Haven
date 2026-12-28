/**
 * Changes on top of the live site's words, from the client's onboarding form and TTR's review
 * (December 2026). Kept apart from the generated copy of the live site so each change is easy to
 * see, approve or undo:
 *  - the roof page names cedar shingles and flat roofing and says the company is GAF certified;
 *  - "across Connecticut" becomes the area the client covers;
 *  - the reasons list gains the client's line about who answers the phone;
 *  - the site is roofing only: Siding, Windows, Decks and Baths and Showers are no longer pages;
 *  - one roofing page per town in the area (content/updates.ts TOWNS).
 */
import type { Atom, Page, Section } from "@/lib/types";

export const AREA = "New Haven County and the Central Shoreline";
/** Towns with their own roofing page. Edit this list to add or remove a town page. */
export const TOWNS = ["Hamden", "New Haven", "North Haven", "East Haven", "West Haven", "Branford", "North Branford", "Guilford", "Madison", "Wallingford"];
export const townPath = (town: string) => `/roofing-${town.toLowerCase().replace(/\s+/g, "-")}-ct`;
export const REMOVED = ["/baths-and-showers", "/siding", "/new-page-1", "/decks"];

let n = 0;
const key = () => `u${String(++n).padStart(3, "0")}`;
type Span = string | { strong: string };
const block = (parts: Span[]) => [{ _type: "block", _key: key(), style: "normal", markDefs: [], children: parts.map((p) => ({ _type: "span", _key: key(), text: typeof p === "string" ? p : p.strong, marks: typeof p === "string" ? [] : ["strong"] })) }];
const rt = (...parts: Span[]) => ({ _type: "rt", _key: key(), body: block(parts) }) as unknown as Atom;
const hdg = (level: number, text: string) => ({ _type: "hdg", _key: key(), level, text }) as unknown as Atom;
const item = (text: string) => ({ _key: key(), body: block([text]) });
const list = (items: string[]) => ({ _type: "list", _key: key(), items: items.map(item) }) as unknown as Atom;
const section = (atoms: Atom[]): Section => ({ _type: "section", _key: key(), atoms }) as unknown as Section;

const headingOf = (s: Section) => s.atoms.find((a) => a._type === "hdg")?.text || "";
type ListAtom = Extract<Atom, { _type: "list" }>;
const addItems = (s: Section, items: string[]): Section => ({ ...s, atoms: s.atoms.map((a) => (a._type === "list" ? ({ ...a, items: [...a.items, ...items.map(item)] } as ListAtom) : a)) });
const replaceText = (v: unknown, from: RegExp, to: string): unknown =>
  typeof v === "string" ? v.replace(from, to) : Array.isArray(v) ? v.map((x) => replaceText(x, from, to)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "_key" || k === "href" || k === "src" ? x : replaceText(x, from, to)])) : v;

const WHO_ANSWERS = "You speak to a member of our family, not a call center";
export const GAF = "We are GAF certified, so we mostly use GAF shingles and accessories.";

function roofPage(p: Page): Page {
  return {
    ...p,
    sections: p.sections.map((s) => {
      const h = headingOf(s);
      if (/^roofing materials/i.test(h)) return { ...addItems(s, ["Cedar Shingles", "Flat Roofing"]), atoms: [...addItems(s, ["Cedar Shingles", "Flat Roofing"]).atoms, rt(GAF)] };
      if (/^why choose/i.test(h)) return addItems(s, ["GAF certified", "Financing available", WHO_ANSWERS]);
      return s;
    }),
  };
}

/** One roofing page for a town, built only from facts the client has confirmed. */
function townPage(town: string, roof: Page): Page {
  const why = roof.sections.find((s) => /^why choose/i.test(headingOf(s)));
  const process = roof.sections.find((s) => s.atoms.filter((a) => a._type === "box").length >= 2);
  const cta = roof.sections.find((s) => s.atoms.some((a) => a._type === "form"));
  const place = `${town}, CT`;
  const title = `Roofing in ${place}`;
  const description = `Roof replacement in ${place} by Home Haven Roofing and Restoration: GAF certified, family-owned and operated. Asphalt shingles, cedar shingles and flat roofing. Free estimates.`;
  const rekey = (s: Section): Section => JSON.parse(JSON.stringify(s).replace(/"_key":"([^"]+)"/g, (_m, k) => `"_key":"${k}-${town.toLowerCase().replace(/\s+/g, "-")}"`));
  return {
    _id: `page-town-${town.toLowerCase().replace(/\s+/g, "-")}`,
    kind: "page",
    title,
    path: townPath(town),
    seo: { title: `${title} | Home Haven Roofing and Restoration`, description, canonical: `https://www.homehavenct.com${townPath(town)}`, ogTitle: `${title} | Home Haven Roofing and Restoration`, ogDescription: description, ogType: "website" },
    heroImage: roof.heroImage,
    sections: [
      section([
        hdg(1, title),
        rt({ strong: "Home Haven Roofing and Restoration" }, ` replaces roofs for homeowners in ${town} and the rest of ${AREA}. We are a family-owned company with over 10 years of experience in the home improvement industry.`),
        rt(`When you call us about your roof in ${town}, you speak to a member of our family, not a call center. Estimates are free and financing is available.`),
      ]),
      section([hdg(2, `Roofing We Install in ${town}`), rt(GAF), list(["Asphalt Shingles", "Architectural Shingles", "Impact-Resistant Roofing Options", "Cedar Shingles", "Flat Roofing"])]),
      ...(process ? [rekey(process)] : []),
      ...(why ? [rekey(why)] : []),
      ...(cta ? [rekey(cta)] : []),
    ],
  } as unknown as Page;
}

/** The live site's pages with the changes above applied. */
export function withUpdates(pages: Page[]): Page[] {
  const kept = pages.filter((p) => !REMOVED.includes(p.path)).map((p) => replaceText(p, /homeowners across Connecticut/g, `homeowners across ${AREA}`) as Page);
  const out = kept.map((p) => (p.path === "/new-page" ? roofPage(p) : p));
  const roof = out.find((p) => p.path === "/new-page");
  return roof ? [...out, ...TOWNS.map((t) => townPage(t, roof))] : out;
}
