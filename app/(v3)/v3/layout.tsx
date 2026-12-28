import { Source_Serif_4 } from "next/font/google";
import { V3Header } from "@/components/v3/V3Header";
import { V3Footer } from "@/components/v3/V3Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { Tracking } from "@/components/site/Tracking";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { QuoteProvider } from "@/components/forms/QuoteDialog";
import { getSettings } from "@/lib/content";
import { EARLY_QUOTE_SCRIPT } from "@/lib/early-quote";
import { EARLY_FORM_SCRIPT } from "@/lib/early-form";
import { v3href } from "@/components/v3/V3PageView";
import type { NavItem } from "@/lib/types";

const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-v3", display: "swap" });

/** The third version's own chrome: a light header and footer, with every link kept inside /v3. */
export default async function V3Layout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const nav = (items: NavItem[]): NavItem[] => items.map((i) => ({ ...i, href: v3href(i.href), children: i.children && nav(i.children) }));
  const settings = { ...s, headerNav: nav(s.headerNav), footerNav: nav(s.footerNav), towns: s.towns && nav(s.towns) };
  return (
    <div className={`v3 ${serif.variable}`}>
      <QuoteProvider forms={settings.forms} heading={settings.popupHeading} phone={settings.phone}>
        <script dangerouslySetInnerHTML={{ __html: EARLY_QUOTE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_FORM_SCRIPT }} />
        <V3Header settings={settings} />
        <main id="main">{children}</main>
        <V3Footer settings={settings} />
        <MobileBar phoneE164={settings.phoneE164} ctaLabel={settings.headerCta.label} formKey={settings.headerCta.formKey} />
        <Tracking />
        <MotionRoot />
      </QuoteProvider>
    </div>
  );
}
