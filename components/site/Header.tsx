"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Icon } from "@/components/ui/Icon";

type Props = { settings: Pick<SiteSettings, "businessName" | "phone" | "phoneE164" | "headerNav" | "headerCta" | "logo">; home?: string };

/**
 * Fixed header across the full width: clear over the photo banner, a dark glass bar once the page
 * scrolls. Logo on the left, the live menu in small tracked capitals, the phone number and the
 * quote button as a pill.
 */
export function Header({ settings, home = "/" }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // A new page closes the menus
  useEffect(() => { const t = setTimeout(() => { setOpen(false); setDrop(null); }, 0); return () => clearTimeout(t); }, [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    if (!drop) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrop(null); };
    const onDown = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setDrop(null); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [drop]);

  const current = (href: string) => pathname === href;
  const solid = scrolled || open;
  const link = "inline-flex items-center whitespace-nowrap py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/80 transition-colors hover:text-white aria-[current=page]:text-accent";

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-500 ${solid ? "border-white/10 bg-night/85 shadow-[0_20px_40px_-30px_rgb(0_0_0/0.9)] backdrop-blur-xl" : "border-white/10 bg-transparent"}`}>
        <div className="wrap flex h-[72px] items-center gap-6 lg:h-20">
          <Link href={home} aria-label={settings.businessName} className="flex shrink-0 items-center gap-3">
            <Image src="/images/brand/mark-light.png" alt="" width={397} height={263} priority unoptimized className="h-9 w-auto sm:h-10" />
            <Image src="/images/brand/wordmark-light.png" alt={settings.logo?.alt || settings.businessName} width={560} height={62} priority unoptimized className="h-[15px] w-auto sm:h-[17px]" />
          </Link>

          <nav ref={navRef} aria-label="Main" className="ml-auto hidden items-center gap-6 lg:flex xl:gap-8">
            {settings.headerNav.map((item) =>
              item.children?.length ? (
                <div key={item.label} className="relative" onMouseEnter={() => setDrop(item.label)} onMouseLeave={() => setDrop(null)}>
                  <button type="button" className={`${link} gap-1.5`} aria-expanded={drop === item.label} aria-controls="nav-services" onClick={() => setDrop(drop === item.label ? null : item.label)}>
                    {item.label}
                    <svg viewBox="0 0 12 8" className={`h-2 w-2.5 opacity-70 transition-transform duration-300 ${drop === item.label ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1l5 5 5-5" /></svg>
                  </button>
                  <div id="nav-services" className={`absolute left-1/2 top-full w-[290px] -translate-x-1/2 pt-4 transition-all duration-200 ${drop === item.label ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                    <ul className="rounded-[18px] bg-white p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-black/10">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} aria-current={current(c.href) ? "page" : undefined} className="group flex items-center justify-between rounded-xl px-4 py-3 text-[14.5px] font-semibold text-ink transition-colors hover:bg-paper aria-[current=page]:bg-paper">
                            {c.label}
                            <span className="grid h-7 w-7 -translate-x-1 place-items-center rounded-full bg-accent text-night opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"><Icon name="arrow" className="h-3.5 w-3.5" /></span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link key={item.label} href={item.href} aria-current={current(item.href) ? "page" : undefined} className={link}>{item.label}</Link>
              ),
            )}
          </nav>

          <a href={telHref(settings.phoneE164)} className="ml-auto hidden items-center gap-2 whitespace-nowrap text-[13px] font-semibold tracking-[0.06em] text-white transition-colors hover:text-accent md:inline-flex lg:ml-2 lg:hidden xl:inline-flex">
            <Icon name="phone" className="h-4 w-4" />{settings.phone}
          </a>
          <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-sm hidden md:inline-flex">{settings.headerCta.label}</QuoteButton>

          <button type="button" className="-mr-2 ml-auto grid h-11 w-11 place-items-center rounded-full text-white md:ml-0 lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Phone and tablet menu: the whole screen, dark */}
      <div id="mobile-menu" className={`on-dark fixed inset-0 z-30 overflow-y-auto bg-night pt-[72px] transition-opacity duration-200 lg:hidden ${open ? "opacity-100" : "pointer-events-none invisible opacity-0"}`}>
        <nav aria-label="Main" className="wrap pb-32 pt-4">
          <ul className="border-b border-white/10">
            {settings.headerNav.map((item) => (
              <li key={item.label} className="border-t border-white/10">
                {item.children?.length ? (
                  <>
                    <p className="pt-5 text-[11.5px] font-bold uppercase tracking-[0.24em] text-accent">{item.label}</p>
                    <ul className="pb-3 pt-1">
                      {item.children.map((c) => (
                        <li key={c.href}><Link href={c.href} className="h3 flex items-center justify-between py-2.5">{c.label}<Icon name="arrow" className="h-4 w-4 text-white/50" /></Link></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={item.href} className="h3 block py-4">{item.label}</Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <QuoteButton formKey={settings.headerCta.formKey} className="btn w-full">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-ghost w-full"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </nav>
      </div>
    </>
  );
}
