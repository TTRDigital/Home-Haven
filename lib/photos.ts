import library from "@/content/legacy/photo-library.json";
import type { Img } from "@/lib/types";

/**
 * Pairs a picture with a heading only when the heading names what the picture shows
 * ("Siding" -> siding, "Decks" -> a deck). Headings about anything else (process, estimates,
 * why choose us...) get no picture: the design shows the words on their own instead of a
 * picture that does not match. Never repeats a picture on a page.
 *
 * Every picture in the library today is a placeholder (flagged `placeholder`): the live site
 * has no real job photos yet. Swap the files and alts here when the client sends photos.
 */
type LibPhoto = Img & { tags: string[]; placeholder?: boolean };
const LIB = library as LibPhoto[];

/** Heading words -> the picture label they ask for. The first match wins. */
const RULES: [RegExp, string][] = [
  [/\broof(s|ing)?\b|shingles?/i, "roof"],
  [/\bsiding\b/i, "siding"],
  [/\bwindows?\b/i, "windows"],
  [/\bdecks?\b|decking/i, "deck"],
  [/\bbaths?\b|bathrooms?|showers?/i, "bath"],
  [/\bgutters?\b/i, "gutters"],
  [/\bkitchens?\b/i, "kitchen"],
];
/** Headings about a step or a quality, not a thing you can picture. */
const ABSTRACT = /process|estimate|quote|why|choose|faq|question|contact|benefit/i;
const BRAND = /home haven roofing and restoration/gi;

export const photoTagFor = (raw: string): string | null => {
  // The company name is not a topic ("Why Choose Home Haven Roofing..." is not about roofs)
  const heading = (raw || "").replace(BRAND, " ");
  if (!heading.trim() || ABSTRACT.test(heading)) return null;
  return RULES.find(([re]) => re.test(heading))?.[1] ?? null;
};

const strip = ({ tags: _t, placeholder: _p, ...img }: LibPhoto): Img => { void _t; void _p; return img; };

/** Returns a matching picture for a heading, or null when none truly matches. */
export type Picker = (heading: string) => Img | null;

export function createPicker(used: Iterable<string>): Picker {
  const taken = new Set(used);
  return (heading: string) => {
    const tag = photoTagFor(heading);
    if (!tag) return null;
    const choice = LIB.find((p) => !taken.has(p.src) && p.tags.includes(tag));
    if (!choice) return null;
    taken.add(choice.src);
    return strip(choice);
  };
}

/** One picture per service, in menu order, for the home page's gallery. */
export function galleryPhotos(): Img[] {
  return LIB.filter((p) => p.tags.some((t) => RULES.some(([, tag]) => tag === t))).map(strip);
}

/** Roof pictures only: the site is roofing only, so the cards and the gallery use these. */
export function roofPhotos(): Img[] {
  return LIB.filter((p) => p.tags.includes("roof")).map(strip);
}

/** The banner picture for a page that has none of its own (FAQ, Contact): the home page's. */
export function pagePhoto(): Img | null {
  return LIB[0] ? strip(LIB[0]) : null;
}
