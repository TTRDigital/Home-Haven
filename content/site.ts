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
  email: "nick@homehavenct.com",
  email2: "matt@homehavenct.com",
  locality: "Hamden",
  region: "CT",
  postalCode: "06518",
  tagline: "A home’s haven starts from above.",
  // From the client's onboarding form: hours to publish, the area they cover, credentials and standing offers.
  // The pages say the hours, the area and the emails too, from content/pages/build.ts.
  hours: [{ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" }],
  areaServed: ["New Haven County", "Central Shoreline"],
  // An offer shows only with `active: true`. Set it once the text gives the offer's full terms: what a discount
  // is off, from when to when, and any limits.
  offers: [
    { title: "Winter special", text: "25% off roof installs this winter.", active: false },
    { title: "Referral program", text: "Refer a family member or friend. You get $350, and they get $350 toward their new roof.", active: false },
  ],
  highlights: ["GAF certified [exact level]", "Free estimates", "Financing available", "Family-owned and operated"],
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
  // The footer's line from the copy. Registration number and legal name from Connecticut's records (Dec 19, 2026).
  footerNote: "CT Reg. HIC.0704461 · Home Haven Roofing and Home Improvements LLC",
  popupHeading: "Get Your Free Estimate",
  forms: [QUOTE_FORM],
  logo: { src: "/images/brand/logo.png", alt: "Home Haven Roofing and Restoration", width: 560, height: 488 },
  defaultOgImage: "/images/site/roof-aerial.webp",
  authors: [],
};
