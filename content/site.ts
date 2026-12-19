/**
 * Built-in content of the new site, used whenever Sanity is empty or unreachable: the launch pages
 * (content/pages), and the business facts, menus and form below. The live site's own words stay in
 * content/legacy/site.data.ts for reference; no page is built from them any more.
 * Location is town and ZIP only: the live site shows a P.O. box, which is not shown here.
 */
import { launchPages, tradePages } from "./pages/index.ts";
import { QUOTE_FORM } from "../lib/forms.ts";
import type { Page, SiteSettings } from "@/lib/types";

/** Service pages, in menu order (the business schema's services, a Service schema on each). */
export const servicePaths = tradePages.map((p) => p.path);

export const fallbackPages: Page[] = launchPages;

const services = [
  { label: "Roof Replacement", href: "/roof-replacement-hamden-ct" },
  { label: "Roof Repair", href: "/roof-repair-hamden-ct" },
  { label: "Storm Damage", href: "/storm-damage-roof-repair-hamden-ct" },
  { label: "Siding", href: "/siding-replacement-hamden-ct" },
  { label: "Windows", href: "/window-replacement-hamden-ct" },
  { label: "Decks", href: "/deck-builder-hamden-ct" },
  { label: "Bath and Shower", href: "/bathroom-remodeling-hamden-ct" },
];

export const fallbackSettings: SiteSettings = {
  businessName: "Home Haven Roofing and Restoration",
  phone: "(203) 507-3686",
  phoneE164: "+12035073686",
  // On today's contact page, but bracketed until Home Haven confirms it stays the public address (items 19 and 30
  // of the copy's list): the footer shows it as a placeholder, and search engines' business data leaves it out.
  // Once confirmed, write the bare address here.
  email: "[nick@homehavenct.com, or a general address: to confirm, item 30]",
  locality: "Hamden",
  region: "CT",
  postalCode: "06518",
  tagline: "A home’s haven starts from above.",
  // No opening hours, town list or social profiles confirmed yet
  hours: [],
  areaServed: [],
  socials: [],
  // The logo links home; six items and the phone number would not fit a laptop-width header
  headerNav: [
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/roof-replacement-hamden-ct", children: services },
    { label: "Service Areas", href: "/service-areas" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  headerCta: { label: "Get a Free Estimate", formKey: QUOTE_FORM.formKey },
  footerNav: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Service Areas", href: "/service-areas" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
    { label: "Free Estimate", href: "/free-estimate" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms" },
  ],
  // The footer's line from the copy. Registration number and legal name from Connecticut's records (Dec 19, 2026);
  // brackets are for Home Haven to fill (address, hours)
  footerNote: "CT Reg. HIC.0704461 · Home Haven Roofing and Home Improvements LLC · [street address, or the area served if the address stays hidden, Q18] · [hours, Q19]",
  popupHeading: "Get Your Free Estimate",
  forms: [QUOTE_FORM],
  logo: { src: "/images/brand/logo.png", alt: "Home Haven Roofing and Restoration", width: 560, height: 488 },
  defaultOgImage: "/images/site/roof-aerial.webp",
  authors: [],
};
