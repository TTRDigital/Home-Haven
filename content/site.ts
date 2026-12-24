/**
 * Built-in copy of the live site (homehavenct.com), used whenever Sanity is empty or unreachable.
 * Pages come from the live site's words (generated file), plus the new ones in content/pages; business facts are below.
 * Location is town and ZIP only: the live site shows a P.O. box, which is not shown here.
 */
import { legacyPages } from "./legacy/site.data.ts";
import { QUOTE_FORM } from "../lib/forms.ts";
import { TOWNS, townPath, withUpdates } from "./updates.ts";
import { addedPages } from "./pages/index.ts";
import type { Page, SiteSettings } from "@/lib/types";

/** Service pages, in menu order (schema services, the home page's service list). */
export const servicePaths = ["/new-page"];

export const fallbackPages = [...withUpdates(legacyPages as unknown as Page[]), ...addedPages];

/** The town roofing pages, for the footer. */
export const townLinks = TOWNS.map((t) => ({ label: t, href: townPath(t) }));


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
  // From the client's onboarding form: hours to publish, the area they cover, credentials and standing offers
  hours: [{ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" }],
  areaServed: ["New Haven County", "Central Shoreline"],
  towns: townLinks,
  offers: [
    { title: "Winter special", text: "25% off roof installs this winter." },
    { title: "Referral program", text: "Refer a family member or friend. You get $350, and they get $350 toward their new roof." },
  ],
  highlights: ["GAF certified", "BBB listed", "Free estimates", "Financing available", "Family-owned and operated"],
  socials: [],
  // The live menu: same labels, same pages
  headerNav: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/new-page" },
    { label: "FAQ", href: "/faq-1" },
  ],
  headerCta: { label: "Get Free Quote", formKey: QUOTE_FORM.formKey },
  footerNav: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "FAQ", href: "/faq-1" },
    { label: "Contact", href: "/contact-5" },
    { label: "Roof Repair", href: "/roof-repair-hamden-ct" },
    { label: "Storm Damage", href: "/storm-damage-roof-repair-hamden-ct" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms" },
  ],
  popupHeading: "Get a Free Estimate",
  forms: [QUOTE_FORM],
  logo: { src: "/images/brand/logo.png", alt: "Home Haven Roofing and Restoration", width: 560, height: 488 },
  defaultOgImage: "/images/site/roof-aerial.webp",
  authors: [],
};
