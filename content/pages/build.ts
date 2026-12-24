/**
 * Writes a page in plain markup instead of raw Portable Text, so each page file reads like the
 * approved copy it comes from. The result is the same Page shape the layout engine, Sanity and the
 * seed script use.
 *
 * Blocks (separated by a blank line):
 *   # Heading 1 / ## Heading 2   start a new section
 *   - item                         a list (one item per line), laid out as its own feature
 *   * item                         bullets inside running text (the privacy policy and terms)
 *   1. **Step title.** words       a numbered step (a feature box); steps become the flash cards
 *   Q: question / A: answer        a question and its answer (pairs of lines)
 *   {form}                         the estimate form
 *   anything else                  a paragraph
 *
 * Inline: **bold**, [words](/address) for a link, and [words] for a placeholder: something Home
 * Haven still has to give or confirm. A placeholder is shown on the page, brackets and all, marked
 * so it cannot be missed, and is never filled with a guess.
 */
import library from "../legacy/photo-library.json" with { type: "json" };
import type { Atom, Img, Page, RichText, Section } from "@/lib/types";

const ORIGIN = "https://www.homehavenct.com";

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type Block = { _type: "block"; _key: string; style: "normal"; markDefs: { _type: "link"; _key: string; href: string }[]; children: Span[] };

/** **, [words](address) or [placeholder]. A placeholder may not hold brackets of its own. */
const TOKEN = /\*\*|\[([^\][]+)\]\(([^)\s]+)\)|\[([^\][]+)\]/g;

/** One paragraph of inline markup as a Portable Text block. */
export function inline(text: string, key: () => string): Block {
  const children: Span[] = [];
  const markDefs: Block["markDefs"] = [];
  let bold = false;
  let last = 0;
  const push = (t: string, marks: string[]) => {
    if (t) children.push({ _type: "span", _key: key(), text: t, marks: [...marks, ...(bold ? ["strong"] : [])] });
  };
  for (const m of text.matchAll(TOKEN)) {
    push(text.slice(last, m.index), []);
    if (m[0] === "**") bold = !bold;
    else if (m[2]) {
      const k = key();
      markDefs.push({ _type: "link", _key: k, href: m[2] });
      push(m[1], [k]);
    } else push(`[${m[3]}]`, ["todo"]);
    last = m.index + m[0].length;
  }
  push(text.slice(last), []);
  if (bold) throw new Error(`Unclosed ** in: ${text}`);
  if (/[[\]]/.test(children.filter((c) => !c.marks.includes("todo")).map((c) => c.text).join(""))) throw new Error(`Stray bracket in: ${text}`);
  return { _type: "block", _key: key(), style: "normal", markDefs, children };
}

/** A page body in the markup above, as sections of atoms. */
export function sections(body: string, prefix: string): Section[] {
  let n = 0;
  const key = () => `${prefix}-${(n++).toString(36)}`;
  const rich = (t: string): RichText => [inline(t, key)] as unknown as RichText;
  const out: Section[] = [];
  const current = () => {
    if (!out.length) out.push({ _key: key(), atoms: [] });
    return out[out.length - 1].atoms;
  };
  for (const raw of body.trim().split(/\n\s*\n/)) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    const first = lines[0];
    const h = first.match(/^(#{1,3})\s+(.+)$/);
    if (h) {
      if (lines.length > 1) throw new Error(`A heading stands alone: ${first}`);
      out.push({ _key: key(), atoms: [{ _type: "hdg", _key: key(), level: h[1].length, text: h[2] }] });
    } else if (first === "{form}") {
      current().push({ _type: "form", _key: key(), formKey: "quote" });
    } else if (first.startsWith("* ")) {
      const body = lines.map((l) => ({ ...inline(l.replace(/^\*\s+/, ""), key), listItem: "bullet", level: 1 }));
      current().push({ _type: "rt", _key: key(), body: body as unknown as RichText });
    } else if (first.startsWith("- ")) {
      current().push({ _type: "list", _key: key(), items: lines.map((l) => ({ _key: key(), body: rich(l.replace(/^-\s+/, "")) })) });
    } else if (/^\d+\.\s/.test(first)) {
      for (const l of lines) {
        const m = l.match(/^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$/);
        if (!m) throw new Error(`A step starts with its bold title: ${l}`);
        current().push({ _type: "box", _key: key(), title: m[1].replace(/\.$/, ""), ...(m[2] ? { body: rich(m[2]) } : {}) });
      }
    } else if (first.startsWith("Q: ")) {
      if (lines.length % 2) throw new Error(`Questions come in Q/A pairs: ${first}`);
      const items = [];
      for (let i = 0; i < lines.length; i += 2) {
        if (!lines[i].startsWith("Q: ") || !lines[i + 1].startsWith("A: ")) throw new Error(`Expected Q:/A: at ${lines[i]}`);
        items.push({ _key: key(), question: lines[i].slice(3), answer: rich(lines[i + 1].slice(3)) });
      }
      current().push({ _type: "faq", _key: key(), items });
    } else {
      current().push({ _type: "rt", _key: key(), body: rich(lines.join(" ")) });
    }
  }
  for (const s of out) check(s);
  return out;
}

/** The layout engine shows only the heading and questions of a section with questions, and only steps and paragraphs beside steps. */
function check(s: Section) {
  const types = new Set(s.atoms.map((a: Atom) => a._type));
  const name = s.atoms.find((a) => a._type === "hdg");
  const where = name && name._type === "hdg" ? name.text : s._key;
  if (types.has("faq") && [...types].some((t) => t !== "faq" && t !== "hdg")) throw new Error(`Questions share a section only with its heading: ${where}`);
  if (types.has("box") && types.has("list")) throw new Error(`Steps and a list in one section: ${where}`);
}

type PhotoName = "roof-aerial" | "roof-shingles" | "siding" | "windows" | "deck" | "shower";

/** A banner picture from the photo library (every one is a placeholder until Home Haven sends job photos). */
export function photo(name: PhotoName): Img {
  const p = (library as (Img & { tags?: string[]; placeholder?: boolean })[]).find((x) => x.src === `/images/site/${name}.webp`);
  if (!p) throw new Error(`No picture ${name}`);
  return { src: p.src, alt: p.alt, width: p.width, height: p.height };
}

export type PageSpec = {
  id: string;
  /** Short name: the breadcrumb, and the line above the H1 unless `eyebrow` is set. */
  title: string;
  path: string;
  seo: { title: string; description: string; robots?: string };
  heroImage?: Img;
  eyebrow?: string;
  /** The banner's main button. */
  ctaLabel?: string;
  body: string;
};

export function page(p: PageSpec): Page {
  return {
    _id: `page-${p.id}`,
    kind: "page",
    title: p.title,
    path: p.path,
    seo: { ...p.seo, canonical: p.path === "/" ? ORIGIN : `${ORIGIN}${p.path}` },
    heroImage: p.heroImage || null,
    ...(p.eyebrow ? { eyebrow: p.eyebrow } : {}),
    ...(p.ctaLabel ? { ctaLabel: p.ctaLabel } : {}),
    sections: sections(p.body, p.id),
  };
}

/** The phone number as a tap-to-call link, in bold. */
export const CALL = "**[(203) 507-3686](tel:+12035073686)**";

/** Hours, area and emails as the pages say them: the same facts as in content/site.ts (tests/content.test.ts compares them). */
export const HOURS = "Monday through Friday, 8am to 6pm";
export const AREA = "across New Haven County and along the Central Shoreline";
export const EMAILS = "[nick@homehavenct.com](mailto:nick@homehavenct.com) or [matt@homehavenct.com](mailto:matt@homehavenct.com)";
