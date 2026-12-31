"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import { QuoteButton } from "@/components/forms/QuoteDialog";

/** Sixth version's header, after the reference site: a thin dark line with the credentials and phone, then a white bar with capital links and one button. */
export function V6Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOpen(false), 0); return () => clearTimeout(t); }, [pathname]);
  const link = "text-[12px] font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent aria-[current=page]:text-accent";
  const facts = (settings.highlights || []).filter((t) => /gaf|bbb/i.test(t));
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white print:static">
      <div className="bg-night text-white">
        <div className="wrap flex h-8 items-center justify-between gap-4 text-[11px] font-semibold tracking-[0.04em]">
          <p className="truncate">{facts.join(" · ")}</p>
          <a href={telHref(settings.phoneE164)} className="flex shrink-0 items-center gap-1.5 text-sand"><Icon name="phone" className="h-3 w-3" />{settings.phone}</a>
        </div>
      </div>
      <div className="wrap flex h-[62px] items-center gap-7 lg:h-[72px]">
        <Link href="/v6" aria-label={settings.businessName} className="flex shrink-0 items-center gap-2.5">
          <Image src="/images/brand/mark-dark.png" alt="" width={397} height={263} className="h-8 w-auto" priority />
          <Image src="/images/brand/wordmark-dark.png" alt="" width={560} height={62} className="h-[13px] w-auto" priority />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-8 lg:flex">
          {settings.headerNav.map((n) =>
            n.children?.length ? (
              <div key={n.label} className="group relative">
                <Link href={n.href} aria-haspopup="true" className={`${link} inline-flex items-center gap-1.5 py-6`}>{n.label}<svg viewBox="0 0 12 12" className="h-2.5 w-2.5 transition-transform duration-300 group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg></Link>
                <ul className="invisible absolute left-1/2 top-full w-[260px] -translate-x-1/2 translate-y-2 rounded-[8px] border border-rule bg-white p-2 opacity-0 shadow-[0_30px_60px_-30px_rgb(12_16_19/0.45)] transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {n.children.map((c) => (
                    <li key={c.href}><Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="flex items-center justify-between rounded-[6px] px-4 py-3 text-[14px] font-semibold text-ink transition-colors hover:bg-paper hover:text-accent aria-[current=page]:text-accent">{c.label}<Icon name="arrow" className="h-4 w-4 text-soft" /></Link></li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined} className={link}>{n.label}</Link>
            ),
          )}
        </nav>
        <a href={telHref(settings.phoneE164)} className="ml-auto hidden items-center gap-2 whitespace-nowrap text-[14px] font-bold text-ink xl:flex lg:ml-0">
          <Icon name="phone" className="h-4 w-4 text-accent" />{settings.phone}
        </a>
        <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-sm hidden md:inline-flex">{settings.headerCta.label}</QuoteButton>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} className="ml-auto grid h-11 w-11 place-items-center rounded-lg text-ink md:ml-0 lg:hidden">
          <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <nav aria-label="Main" className="border-t border-rule bg-white lg:hidden">
          <ul className="wrap grid py-3">
            {settings.headerNav.map((n) => (
              <li key={n.label} className="border-b border-rule last:border-0">
                <Link href={n.href} className="block py-3.5 font-serif text-[1.15rem] font-semibold uppercase text-ink">{n.label}</Link>
                {!!n.children?.length && <ul className="grid gap-1 pb-4 pl-4">{n.children.map((c) => <li key={c.href}><Link href={c.href} className="block py-1.5 text-[15.5px] text-body">{c.label}</Link></li>)}</ul>}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
