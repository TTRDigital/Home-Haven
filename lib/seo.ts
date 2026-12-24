import type { Metadata } from "next";
import type { Atom, Page, SiteSettings } from "@/lib/types";
import { absUrl, hasPlaceholder, plainText, SITE_URL } from "./site.ts";
import { servicePaths } from "../content/site.ts";

const atomsOf = (p: Page): Atom[] => p.sections.flatMap((s) => s.atoms);

/** First paragraph of the page (its own words), for pages that have no meta description yet. */
export function firstText(p: Page): string {
  for (const a of atomsOf(p)) if (a._type === "rt") { const t = plainText(a.body as never); if (t.length > 40) return t; }
  return "";
}

function clip(s: string, n = 158) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export const isNoindex = (p: Pick<Page, "seo">) => /noindex/i.test(p.seo?.robots || "");

/** Title, description, canonical (always the page's own https address), robots and share tags. */
export function pageMetadata(p: Page, settings: SiteSettings): Metadata {
  const brand = settings.businessName;
  const title = p.seo.title || `${p.title} | ${brand}`;
  const description = p.seo.description || clip(firstText(p));
  const url = absUrl(p.path);
  const noindex = isNoindex(p);
  const ogImage = p.seo.ogImage || p.heroImage?.src || settings.defaultOgImage;
  return {
    title: { absolute: title },
    description: description || undefined,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      title: p.seo.ogTitle || title,
      description: p.seo.ogDescription || description || undefined,
      url,
      siteName: brand,
      locale: "en_US",
      type: "website",
      images: ogImage ? [{ url: ogImage.startsWith("http") ? ogImage : absUrl(ogImage) }] : undefined,
    },
    twitter: { card: "summary_large_image", title: p.seo.ogTitle || title, description: p.seo.ogDescription || description || undefined },
  };
}

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BUSINESS_ID = `${SITE_URL}/#business`;

/** The service pages (content/site.ts servicePaths), named as in the menu. */
function services(s: SiteSettings) {
  const navName = new Map(s.headerNav.flatMap((n) => n.children || []).map((c) => [c.href, c.label]));
  return servicePaths.filter((p) => navName.has(p)).map((href) => ({ href, label: navName.get(href)! }));
}

/** The business, on the home and contact pages. Town and ZIP only (no street address, no P.O. box); no ratings or reviews markup. */
export function businessJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "RoofingContractor",
    "@id": BUSINESS_ID,
    name: s.businessName,
    url: `${SITE_URL}/`,
    logo: absUrl(s.logo?.src || "/images/brand/logo.png"),
    image: absUrl(s.defaultOgImage || "/images/site/roof-aerial.webp"),
    telephone: s.phoneE164,
    ...(s.email && !hasPlaceholder(s.email) ? { email: s.email } : {}),
    address: { "@type": "PostalAddress", addressLocality: s.locality, addressRegion: s.region, postalCode: s.postalCode, addressCountry: "US" },
    ...(s.areaServed.length ? { areaServed: s.areaServed.map((name) => ({ "@type": "AdministrativeArea", name })) } : {}),
    ...(s.hours.length ? { openingHoursSpecification: s.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })) } : {}),
    ...(s.socials.length ? { sameAs: s.socials.map((x) => x.href) } : {}),
    parentOrganization: { "@id": ORG_ID },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services(s).map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.label, url: absUrl(x.href), provider: { "@id": BUSINESS_ID } } })),
    },
  };
}

export function organizationJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: s.businessName,
    url: `${SITE_URL}/`,
    telephone: s.phoneE164,
    logo: { "@type": "ImageObject", "@id": `${SITE_URL}/#logo`, url: absUrl(s.logo?.src || "/images/brand/logo.png"), caption: s.businessName },
    image: { "@id": `${SITE_URL}/#logo` },
    ...(s.socials.length ? { sameAs: s.socials.map((x) => x.href) } : {}),
  };
}

export function websiteJsonLd(s: SiteSettings) {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE_URL}/`, name: s.businessName, publisher: { "@id": ORG_ID }, inLanguage: "en-US" };
}

export function breadcrumbJsonLd(p: Page) {
  const items = [{ name: "Home", path: "/" }, ...(p.path !== "/" ? [{ name: p.title, path: p.path }] : [])];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absUrl(it.path) })),
  };
}

/** Questions and answers that are visible on the page (its FAQ blocks). One whose question or answer still holds a [placeholder] is not final yet, and stays out. */
export function visibleFaqs(p: Page): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  for (const a of atomsOf(p)) if (a._type === "faq") for (const it of a.items) {
    const ans = plainText(it.answer as never);
    if (it.question && ans && !hasPlaceholder(it.question) && !hasPlaceholder(ans)) out.push({ q: it.question, a: ans });
  }
  return out;
}

/** A trade page's service, offered by the business, in its home town. */
export function serviceJsonLd(p: Page, s: SiteSettings) {
  const h1 = atomsOf(p).find((a) => a._type === "hdg" && a.level === 1);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absUrl(p.path)}#service`,
    name: h1 && h1._type === "hdg" ? h1.text : p.title,
    serviceType: p.title,
    url: absUrl(p.path),
    provider: { "@id": BUSINESS_ID },
    areaServed: s.areaServed.length ? s.areaServed.map((name) => ({ "@type": "AdministrativeArea", name })) : { "@type": "City", name: `${s.locality}, ${s.region}` },
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}

export function webPageJsonLd(p: Page, description?: string) {
  const img = p.heroImage;
  const url = (src: string) => (src.startsWith("http") ? src : absUrl(src));
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": absUrl(p.path),
    url: absUrl(p.path),
    name: p.seo.title || p.title,
    // A description that still holds a placeholder stays out of the data search engines read.
    ...(description && !hasPlaceholder(description) ? { description } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
    ...(img ? { primaryImageOfPage: { "@type": "ImageObject", url: url(img.src), ...(img.alt ? { caption: img.alt } : {}) } } : {}),
    inLanguage: "en-US",
  };
}
