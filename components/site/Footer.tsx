import Link from "next/link";
import Image from "next/image";
import type { SiteSettings } from "@/lib/types";
import { hasPlaceholder, hoursText, telHref } from "@/lib/site";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { Inline } from "@/components/ui/Inline";

/** Footer: logo and the live site's footer line, the menu, the services and how to reach the company (town and ZIP only). */
export function Footer({ settings: s }: { settings: SiteSettings }) {
  const services = s.headerNav.find((n) => n.children?.length);
  const contact = s.footerNav.find((n) => /contact/i.test(n.label));
  const head = "text-[12.5px] font-semibold uppercase tracking-[0.2em] text-white/55";
  const item = "text-white transition-colors hover:text-sand";
  return (
    <footer className="on-dark bg-night pb-28 md:pb-0">
      <div className="wrap pt-20 md:pt-28">
        {s.tagline && <p className="h1 max-w-[900px] !text-[clamp(2.6rem,6.4vw,5.6rem)]" data-reveal=""><Accent text={s.tagline} /></p>}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row" data-reveal="">
          <QuoteButton formKey={s.headerCta.formKey} className="btn btn-white">{s.headerCta.label}</QuoteButton>
          <a href={telHref(s.phoneE164)} className="btn btn-glass">{s.phone}</a>
        </div>
      </div>
      <div className="wrap mt-16 grid gap-12 border-t border-white/15 py-14 md:mt-24 md:grid-cols-[1.3fr_1fr_1fr_1.1fr] md:py-16">
        <div>
          <span className="flex items-center gap-3"><Image src="/images/brand/mark-light.png" alt="" width={397} height={263} unoptimized className="h-14 w-auto" /><Image src="/images/brand/wordmark-light.png" alt={s.logo?.alt || s.businessName} width={560} height={62} unoptimized className="h-[19px] w-auto" /></span>
        </div>
        <nav aria-label="Footer">
          <p className={head}>{s.businessName.split(" ").slice(0, 2).join(" ")}</p>
          <ul className="mt-5 grid gap-2.5">
            {s.footerNav.map((n) => <li key={n.href}><Link href={n.href} className={item}>{n.label}</Link></li>)}
          </ul>
        </nav>
        {services && (
          <nav aria-label={services.label}>
            <p className={head}>{services.label}</p>
            <ul className="mt-5 grid gap-2.5">
              {services.children!.map((n) => <li key={n.href}><Link href={n.href} className={item}>{n.label}</Link></li>)}
            </ul>
          </nav>
        )}
        <div>
          <p className={head}>{contact?.label || "Contact"}</p>
          <ul className="mt-5 grid gap-2.5">
            <li><a href={telHref(s.phoneE164)} className={`${item} font-semibold`}>{s.phone}</a></li>
            {[s.email, s.email2].filter((e): e is string => !!e).map((e) => <li key={e} className="[overflow-wrap:anywhere]">{hasPlaceholder(e) ? <Inline text={e} /> : <a href={`mailto:${e}`} className={item}>{e}</a>}</li>)}
            <li>{s.locality}, {s.region} {s.postalCode}</li>
            {hoursText(s.hours).map((h) => <li key={h}>{h}</li>)}
            {s.areaServed.length > 0 && <li>{s.areaServed.join(" · ")}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-6 text-[14px] text-white/60">© {new Date().getFullYear()} {s.businessName}{s.footerNote && <> · <Inline text={s.footerNote} /></>}</p>
      </div>
    </footer>
  );
}
