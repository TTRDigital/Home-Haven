"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import { QuoteButton } from "@/components/forms/QuoteDialog";

/** Third version's header: a plain white bar that stays at the top, dark logo, quiet links, one red button. */
export function V3Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOpen(false), 0); return () => clearTimeout(t); }, [pathname]);
  const links = settings.headerNav.flatMap((n) => (n.children?.length ? n.children : [n]));
  const link = "text-[15px] font-medium text-body transition-colors hover:text-ink aria-[current=page]:text-ink";
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white/90 backdrop-blur-md print:static">
      <div className="wrap flex h-[68px] items-center gap-8 lg:h-[76px]">
        <Link href="/v3" aria-label={settings.businessName} className="flex shrink-0 items-center gap-2.5">
          <Image src="/images/brand/mark-dark.png" alt="" width={397} height={263} className="h-8 w-auto" priority />
          <Image src="/images/brand/wordmark-dark.png" alt="" width={560} height={62} className="h-[13px] w-auto" priority />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-8 lg:flex">
          {links.map((n) => <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined} className={link}>{n.label}</Link>)}
        </nav>
        <a href={telHref(settings.phoneE164)} className="ml-auto hidden items-center gap-2 whitespace-nowrap text-[15px] font-semibold text-ink md:flex lg:ml-0">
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
            {links.map((n) => <li key={n.href}><Link href={n.href} className="block border-b border-rule py-4 font-serif text-[1.3rem] text-ink last:border-0">{n.label}</Link></li>)}
          </ul>
        </nav>
      )}
    </header>
  );
}
