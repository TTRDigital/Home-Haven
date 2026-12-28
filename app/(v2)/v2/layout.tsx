import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { Tracking } from "@/components/site/Tracking";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { QuoteProvider } from "@/components/forms/QuoteDialog";
import { getSettings } from "@/lib/content";
import { EARLY_QUOTE_SCRIPT } from "@/lib/early-quote";
import { EARLY_FORM_SCRIPT } from "@/lib/early-form";
import { v2href } from "@/components/v2/V2PageView";
import type { NavItem } from "@/lib/types";

/** The second version's own chrome: the same header, footer and quote pop-up, with every link kept inside /v2. */
export default async function V2Layout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const nav = (items: NavItem[]): NavItem[] => items.map((i) => ({ ...i, href: v2href(i.href), children: i.children && nav(i.children) }));
  const settings = { ...s, headerNav: nav(s.headerNav), footerNav: nav(s.footerNav) };
  return (
    <div className="v2">
      <QuoteProvider forms={settings.forms} heading={settings.popupHeading} phone={settings.phone}>
        <script dangerouslySetInnerHTML={{ __html: EARLY_QUOTE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_FORM_SCRIPT }} />
        <Header settings={settings} home="/v2" />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <MobileBar phoneE164={settings.phoneE164} ctaLabel={settings.headerCta.label} formKey={settings.headerCta.formKey} />
        <Tracking />
        <MotionRoot />
      </QuoteProvider>
    </div>
  );
}
