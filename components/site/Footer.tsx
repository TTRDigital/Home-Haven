import Link from "next/link";
import Image from "next/image";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";

/** Footer: logo and the live site's footer line, the menu, the services and how to reach the company (town and ZIP only). */
export function Footer({ settings: s }: { settings: SiteSettings }) {
  const services = s.headerNav.find((n) => n.children?.length);
  const contact = s.footerNav.find((n) => /contact/i.test(n.label));
  const head = "text-[12.5px] font-semibold uppercase tracking-[0.2em] text-accent";
  const item = "text-ink transition-colors hover:text-accent";
  return (
    <footer className="border-t border-rule bg-tint pb-28 md:pb-0">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1.1fr] md:py-20">
        <div>
          {s.logo && <Image src={s.logo.src} alt={s.logo.alt} width={s.logo.width} height={s.logo.height} className="h-[92px] w-auto mix-blend-multiply" sizes="110px" />}
          {s.tagline && <p className="mt-6 max-w-[16rem] font-serif text-[1.45rem] italic leading-snug text-ink">{s.tagline}</p>}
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
      <div className="border-t border-rule">
        <p className="wrap py-6 text-[14px]">© {new Date().getFullYear()} {s.businessName}</p>
      </div>
    </footer>
  );
}
