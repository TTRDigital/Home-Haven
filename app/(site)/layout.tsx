import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { Tracking } from "@/components/site/Tracking";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { QuoteProvider } from "@/components/forms/QuoteDialog";
import { JsonLd } from "@/components/blocks/JsonLd";
import { getSettings } from "@/lib/content";
import { businessJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { EARLY_QUOTE_SCRIPT } from "@/lib/early-quote";
import { EARLY_FORM_SCRIPT } from "@/lib/early-form";

/** Public site chrome: header, footer, quote pop-up, phone bottom bar, tracking and business schema. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <QuoteProvider forms={settings.forms} heading={settings.popupHeading} phone={settings.phone}>
      {/* Remembers a "Get Free Quote" tap made before the scripts load; the pop-up opens it when ready */}
      <script dangerouslySetInnerHTML={{ __html: EARLY_QUOTE_SCRIPT }} />
      {/* Holds a press on a form's Submit made before the scripts load; the form sends it when ready */}
      <script dangerouslySetInnerHTML={{ __html: EARLY_FORM_SCRIPT }} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-medium focus:text-white">Skip to content</a>
      <Header settings={{ businessName: settings.businessName, phone: settings.phone, phoneE164: settings.phoneE164, headerNav: settings.headerNav, headerCta: settings.headerCta, logo: settings.logo }} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <MobileBar phoneE164={settings.phoneE164} ctaLabel={settings.headerCta.label} formKey={settings.headerCta.formKey} />
      <JsonLd data={organizationJsonLd(settings)} />
      <JsonLd data={websiteJsonLd(settings)} />
      <JsonLd data={businessJsonLd(settings)} />
      <Tracking />
      <MotionRoot />
    </QuoteProvider>
  );
}
