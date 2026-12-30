import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { Tracking } from "@/components/site/Tracking";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { QuoteProvider } from "@/components/forms/QuoteDialog";
import { getSettings } from "@/lib/content";
import { EARLY_QUOTE_SCRIPT } from "@/lib/early-quote";
import { v4href } from "@/components/v4/V4PageView";
import type { NavItem } from "@/lib/types";

/** The fourth version's own chrome: the same header, footer and quote pop-up, with every link kept inside /v4. */
export default async function V4Layout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const nav = (items: NavItem[]): NavItem[] => items.map((i) => ({ ...i, href: v4href(i.href), children: i.children && nav(i.children) }));
  const settings = { ...s, headerNav: nav(s.headerNav), footerNav: nav(s.footerNav), towns: s.towns && nav(s.towns) };
  return (
    <div className="v2 v4">
      <QuoteProvider forms={settings.forms} heading={settings.popupHeading} phone={settings.phone}>
        <script dangerouslySetInnerHTML={{ __html: EARLY_QUOTE_SCRIPT }} />
        <Header settings={settings} home="/v4" />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <MobileBar phoneE164={settings.phoneE164} ctaLabel={settings.headerCta.label} formKey={settings.headerCta.formKey} />
        <Tracking />
        <MotionRoot />
      </QuoteProvider>
    </div>
  );
}
