import Link from "next/link";
import Image from "next/image";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";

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
          {s.logo && <span className="inline-block rounded-[22px] bg-white p-3"><Image src={s.logo.src} alt={s.logo.alt} width={s.logo.width} height={s.logo.height} className="h-[84px] w-auto" sizes="110px" /></span>}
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
            {s.email && <li><a href={`mailto:${s.email}`} className={`${item} break-all`}>{s.email}</a></li>}
            <li>{s.locality}, {s.region} {s.postalCode}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-6 text-[14px] text-white/60">© {new Date().getFullYear()} {s.businessName}</p>
      </div>
    </footer>
  );
}
