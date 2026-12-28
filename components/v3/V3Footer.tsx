import Link from "next/link";
import Image from "next/image";
import type { SiteSettings } from "@/lib/types";
import { hoursText, telHref } from "@/lib/site";

/** Third version's footer: light, three plain columns and the towns underneath. */
export function V3Footer({ settings: s }: { settings: SiteSettings }) {
  const head = "text-[12px] font-semibold uppercase tracking-[0.14em] text-soft";
  const item = "text-[15px] text-body transition-colors hover:text-ink";
  const links = s.headerNav.flatMap((n) => (n.children?.length ? n.children : [n]));
  return (
    <footer className="border-t border-rule bg-paper pb-24 md:pb-0">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr] lg:py-20">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/images/brand/mark-dark.png" alt="" width={397} height={263} className="h-9 w-auto" />
            <Image src="/images/brand/wordmark-dark.png" alt={s.businessName} width={560} height={62} className="h-[14px] w-auto" />
          </div>
          {s.tagline && <p className="mt-6 max-w-[22rem] font-serif text-[1.5rem] leading-snug text-ink">{s.tagline}</p>}
        </div>
        <nav aria-label={s.businessName}>
          <p className={head}>{s.businessName.split(" ").slice(0, 2).join(" ")}</p>
          <ul className="mt-5 grid gap-3">{links.map((n) => <li key={n.href}><Link href={n.href} className={item}>{n.label}</Link></li>)}</ul>
        </nav>
        <div>
          <p className={head}>{links.find((n) => /contact/i.test(n.label))?.label || "Contact"}</p>
          <ul className="mt-5 grid gap-3">
            <li><a href={telHref(s.phoneE164)} className="text-[15px] font-semibold text-ink">{s.phone}</a></li>
            {[s.email, s.email2].filter(Boolean).map((e) => <li key={e}><a href={`mailto:${e}`} className={item}>{e}</a></li>)}
            <li className="text-[15px] text-body">{s.locality}, {s.region} {s.postalCode}</li>
            {hoursText(s.hours).map((h) => <li key={h} className="text-[15px] text-body">{h}</li>)}
          </ul>
        </div>
      </div>
      {!!s.towns?.length && (
        <nav aria-label={s.areaServed.join(", ")} className="wrap border-t border-rule py-8">
          <p className={head}>{s.areaServed.join(" · ")}</p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">{s.towns.map((t) => <li key={t.href}><Link href={t.href} className={item}>{t.label}</Link></li>)}</ul>
        </nav>
      )}
      <div className="wrap border-t border-rule py-6 text-[13px] text-soft">© {new Date().getFullYear()} {s.businessName}</div>
    </footer>
  );
}
