/**
 * Shapes the site renders. Sanity queries project into these, and the built-in copy
 * of the live site (content/legacy/site.data.ts) is written in them directly, so every
 * page works the same with or without the CMS.
 */
import type { PortableTextBlock } from "@portabletext/react";

export type Img = {
  /** Local path (/images/...) or a Sanity CDN URL. */
  src: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
  /** Sanity image hotspot (0..1), used for object-position. */
  hotspot?: { x: number; y: number } | null;
};

export type RichText = PortableTextBlock[];

/* ---- Page building blocks (one "atom" = one widget of the live page) ---- */
export type HeadingAtom = { _type: "hdg"; _key: string; level: number; text: string; href?: string };
export type TextAtom = { _type: "rt"; _key: string; body: RichText };
export type ButtonAtom = { _type: "btn"; _key: string; label: string; href?: string; formKey?: string };
export type BoxAtom = { _type: "box"; _key: string; title?: string; text?: string; body?: RichText; href?: string; image?: Img | null };
export type ListAtom = { _type: "list"; _key: string; items: { _key: string; body: RichText; href?: string }[] };
export type FaqAtom = { _type: "faq"; _key: string; items: { _key: string; question: string; answer: RichText }[] };
export type ReviewsAtom = { _type: "reviews"; _key: string; items: { _key: string; name?: string; meta?: string; text: string; href?: string }[] };
export type ImageAtom = { _type: "img"; _key: string; image: Img; caption?: string };
export type GalleryAtom = { _type: "gallery"; _key: string; images: Img[]; large?: boolean };
export type FormAtom = { _type: "form"; _key: string; formKey: string };
export type HtmlAtom = { _type: "html"; _key: string; html: string };
export type MapAtom = { _type: "map"; _key: string; title?: string; url: string };
export type VideoAtom = { _type: "video"; _key: string; url: string };
/** Before-and-after pairs, shown as drag sliders. */
export type BeforeAfterAtom = { _type: "ba"; _key: string; items: { _key: string; before: Img; after: Img; caption?: string }[] };

export type Atom = HeadingAtom | TextAtom | ButtonAtom | BoxAtom | ListAtom | FaqAtom | ReviewsAtom | ImageAtom | GalleryAtom | FormAtom | HtmlAtom | MapAtom | VideoAtom | BeforeAfterAtom;
export type Section = { _key: string; atoms: Atom[]; anchor?: string };

export type Seo = {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: string;
  ogImage?: string;
};

export type PageKind = "page" | "post" | "archive";

export type Page = {
  _id: string;
  kind: PageKind;
  title: string;
  /** Exact address as on the live site: lowercase, no trailing slash, e.g. /siding */
  path: string;
  seo: Seo;
  sections: Section[];
  heroImage?: Img | null;
  /** Posts */
  date?: string;
  modified?: string;
  author?: string;
  authorSlug?: string;
  categories?: string[];
  excerpt?: string;
  featuredImage?: Img | null;
  /** Archives (blog index, category, author) */
  archive?: "blog" | "category" | "author";
  heading?: string;
  category?: string;
};

export type FormField = { id: string; type: string; label: string; placeholder?: string; required?: boolean; options?: string[]; text?: string };
/** redirect: a thank-you page, or empty to show `success` in place of the form (as the live site does). */
export type FormDef = { formKey: string; name: string; redirect: string; success?: string; tag?: string; fields: FormField[]; button?: string };

export type NavItem = { label: string; href: string; children?: NavItem[] };

export type SiteSettings = {
  businessName: string;
  phone: string;
  phoneE164: string;
  email?: string;
  /** A second address to publish beside the first. */
  email2?: string;
  /** Short facts shown as a strip under the home banner (credentials and standing offers the client confirmed). */
  highlights?: string[];
  /** Current offers the client has confirmed, shown on the home page. */
  offers?: { title: string; text: string }[];
  /** The company's Google profile: where "See all reviews" and "Leave a review" go. */
  google?: { profileUrl: string; reviewUrl: string; /** Review widget ID from the company's reputation tool. */ widgetId?: string };
  /** Town and ZIP only, never a street address. */
  locality: string;
  region: string;
  postalCode: string;
  hours: { days: string[]; opens: string; closes: string }[];
  areaServed: string[];
  /** Town pages, listed in the footer. */
  towns?: NavItem[];
  /** Real customer reviews, word for word, with the reviewer's name and where it was posted. */
  reviews?: { name: string; text: string; source?: string }[];
  /** Where the company is rated or accredited: the source, and the two lines under it. Only confirmed figures. */
  trust?: { name: string; line: string; strong: string; href?: string }[];
  /** Before-and-after photo pairs of real jobs. */
  beforeAfter?: { before: Img; after: Img; caption?: string }[];
  /** The line under the logo in the footer (the live site's). */
  tagline?: string;
  socials: { label: string; href: string }[];
  headerNav: NavItem[];
  headerCta: { label: string; formKey?: string };
  footerNav: NavItem[];
  popupHeading: string;
  forms: FormDef[];
  logo?: Img | null;
  defaultOgImage?: string;
  /** Blog authors (byline, bio box under posts, author pages). */
  authors: { slug: string; name: string; role?: string; bio?: string }[];
};
