/**
 * Changes on top of the live site's words, from the client's onboarding form and their replies
 * (December 2026). Kept apart from the generated copy of the live site so each change is easy to
 * see, approve or undo:
 *  - Home Haven is a general contractor that leads with roofing: every live service page stays,
 *    and Roof Repairs, Gutters and Kitchens (services the client named) each get a page;
 *  - no cedar roofing (not offered) and no flat roofing pages (not promoted);
 *  - the roof page says the company is GAF certified;
 *  - "across Connecticut" becomes the area the client covers;
 *  - the reasons list gains the client's line about who answers the phone;
 *  - the contact page no longer shows the "State of Connecticut" map;
 *  - one roofing page per town in the area (TOWNS).
 */
import type { Atom, Page, Section } from "@/lib/types";

export const AREA = "New Haven County and the Central Shoreline";
/** Towns with their own roofing page. Edit this list to add or remove a town page. */
export const TOWNS = ["Hamden", "New Haven", "North Haven", "East Haven", "West Haven", "Branford", "North Branford", "Guilford", "Madison", "Wallingford"];
export const townPath = (town: string) => `/roofing-${town.toLowerCase().replace(/\s+/g, "-")}-ct`;
/** Services the client named that the live site has no page for. `roof` pages reuse the roof page's sections. */
export const NEW_SERVICES = [
  { label: "Roof Repairs", path: "/roof-repairs", h1: "Roof Repairs", roof: true, photo: { src: "/images/site/roof-repair.webp", alt: "Roofer nailing a new asphalt shingle into place on a roof", width: 1536, height: 1024 }, lead: "We repair roofs for homeowners across New Haven County and the Central Shoreline, including leaks and storm damage. Our team can perform a professional inspection to determine whether a repair or full replacement is the best option." },
  { label: "Gutters", path: "/gutters", h1: "Gutter Installation", roof: false, photo: undefined, lead: "We install and replace gutters, on their own or as part of a new roof or siding project." },
  { label: "Kitchens", path: "/kitchens", h1: "Kitchen Remodeling", roof: false, photo: { src: "/images/site/kitchen.webp", alt: "Bright remodeled kitchen with white cabinets and an island", width: 1536, height: 1024 }, lead: "We remodel kitchens as part of our interior remodeling and restoration work." },
];
export const REMOVED: string[] = [];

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
      if (/^roofing materials/i.test(h)) return { ...s, atoms: [...s.atoms, rt(GAF)] };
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
  const description = `Roof replacement in ${place} by Home Haven Roofing and Restoration: GAF certified, family-owned and operated. Roof repairs and replacements. Free estimates.`;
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
        rt({ strong: "Home Haven Roofing and Restoration" }, ` repairs and replaces roofs for homeowners in ${town} and the rest of ${AREA}. We are a family-owned company with over 10 years of experience in the home improvement industry.`),
        rt(`When you call us about your roof in ${town}, you speak to a member of our family, not a call center. Estimates are free and financing is available.`),
      ]),
      section([hdg(2, `Roofing We Install in ${town}`), rt(GAF), list(["Asphalt Shingles", "Architectural Shingles", "Impact-Resistant Roofing Options"])]),
      ...(process ? [rekey(process)] : []),
      ...(why ? [rekey(why)] : []),
      ...(cta ? [rekey(cta)] : []),
    ],
  } as unknown as Page;
}

/** One page for a service the client named, built only from facts the client has confirmed. */
function servicePage(sv: (typeof NEW_SERVICES)[number], roof: Page, home?: Page): Page {
  const slug = sv.path.slice(1);
  const from = sv.roof ? roof : home || roof;
  const cta = from.sections.find((s) => s.atoms.some((a) => a._type === "form"));
  const why = sv.roof ? roof.sections.find((s) => /^why choose/i.test(headingOf(s))) : undefined;
  const rekey = (s: Section): Section => JSON.parse(JSON.stringify(s).replace(/"_key":"([^"]+)"/g, (_m, k) => `"_key":"${k}-${slug}"`));
  const title = `${sv.h1} | Home Haven Roofing and Restoration`;
  const description = `${sv.h1} in ${AREA} by Home Haven Roofing and Restoration, a family-owned company. Free estimates and financing available.`;
  return {
    _id: `page-service-${slug}`,
    kind: "page",
    title: sv.label,
    path: sv.path,
    seo: { title, description, canonical: `https://www.homehavenct.com${sv.path}`, ogTitle: title, ogDescription: description, ogType: "website" },
    heroImage: sv.photo,
    sections: [
      section([
        hdg(1, sv.h1),
        rt(sv.lead),
        rt({ strong: "Home Haven Roofing and Restoration" }, ` is a family-owned company serving ${AREA}. ${sv.roof ? `${GAF} ` : ""}Estimates are free and financing is available.`),
      ]),
      ...(why ? [rekey(why)] : []),
      ...(cta ? [rekey(cta)] : []),
    ],
  } as unknown as Page;
}

/** The live site's pages with the changes above applied. */
export function withUpdates(pages: Page[]): Page[] {
  const kept = pages
    .filter((p) => !REMOVED.includes(p.path))
    .map((p) => replaceText(p, /homeowners across Connecticut/g, `homeowners across ${AREA}`) as Page)
    // A stray space in a live heading ("T ransform")
    .map((p) => replaceText(p, /\bT ransform\b/g, "Transform") as Page)
    // The contact page's map picture reads "Proudly Serving The State of Connecticut": the client covers the area above, so it is left out
    .map((p) => (p.path === "/contact-5" ? { ...p, sections: p.sections.map((s) => ({ ...s, atoms: s.atoms.filter((a) => !(a._type === "img" && /connecticut-map/.test(a.image.src))) })) } : p));
  const out = kept.map((p) => (p.path === "/new-page" ? roofPage(p) : p));
  const roof = out.find((p) => p.path === "/new-page");
  const home = out.find((p) => p.path === "/");
  return roof ? [...out, ...NEW_SERVICES.map((sv) => servicePage(sv, roof, home)), ...TOWNS.map((t) => townPage(t, roof))] : out;
}
