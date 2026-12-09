"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Icon } from "@/components/ui/Icon";

type Props = { settings: Pick<SiteSettings, "businessName" | "phone" | "phoneE164" | "headerNav" | "headerCta" | "logo"> };

/** Sticky white header: logo, the live menu, the phone number and the quote button. */
export function Header({ settings }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // A new page closes the menus
  useEffect(() => { const t = setTimeout(() => { setOpen(false); setDrop(null); }, 0); return () => clearTimeout(t); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    if (!drop) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrop(null); };
    const onDown = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setDrop(null); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [drop]);

  const current = (href: string) => (href === "/" ? pathname === "/" : pathname === href);
  const link = "relative py-2 text-[15px] font-medium text-ink transition-colors hover:text-accent after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100";

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-[border-color,box-shadow] duration-300 ${scrolled ? "border-rule shadow-[0_8px_30px_-24px_rgb(43_45_47/0.5)]" : "border-transparent"}`}>
      <div className="wrap flex h-[68px] items-center gap-6 md:h-[88px] lg:gap-9">
        <Link href="/" aria-label={settings.businessName} className="shrink-0">
          {settings.logo && <Image src={settings.logo.src} alt={settings.logo.alt} width={settings.logo.width} height={settings.logo.height} priority className="h-[54px] w-auto md:h-[70px]" sizes="90px" />}
        </Link>

        <nav ref={navRef} aria-label="Main" className="ml-auto hidden items-center gap-8 lg:flex">
          {settings.headerNav.map((item) =>
            item.children?.length ? (
              <div key={item.label} className="relative" onMouseEnter={() => setDrop(item.label)} onMouseLeave={() => setDrop(null)}>
                <button type="button" className={`${link} inline-flex items-center gap-1.5`} aria-expanded={drop === item.label} aria-controls="nav-services" onClick={() => setDrop(drop === item.label ? null : item.label)}>
                  {item.label}
                  <svg viewBox="0 0 12 8" className={`h-2 w-3 transition-transform duration-300 ${drop === item.label ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 1l5 5 5-5" /></svg>
                </button>
                <div id="nav-services" className={`absolute left-1/2 top-full w-[280px] -translate-x-1/2 pt-3 transition-all duration-300 ${drop === item.label ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                  <ul className="card overflow-hidden p-2 shadow-[0_24px_60px_-30px_rgb(43_45_47/0.45)]">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} aria-current={current(c.href) ? "page" : undefined} className="group flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-tint aria-[current=page]:bg-tint">
                          {c.label}
                          <Icon name="arrow" className="h-4 w-4 -translate-x-1 text-soft opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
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

        <a href={telHref(settings.phoneE164)} className="ml-auto hidden whitespace-nowrap font-semibold text-ink transition-colors hover:text-accent md:block lg:ml-0">{settings.phone}</a>
        <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-sm hidden md:inline-flex">{settings.headerCta.label}</QuoteButton>

        <button type="button" className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-rule text-ink md:ml-0 lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} className="h-5 w-5" />
        </button>
      </div>

      {/* Phone and tablet menu */}
      <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[68px] z-40 overflow-y-auto bg-white md:top-[88px] lg:hidden">
        <nav aria-label="Main" className="wrap pb-32 pt-4">
          <ul>
            {settings.headerNav.map((item) => (
              <li key={item.label} className="border-b border-rule">
                {item.children?.length ? (
                  <>
                    <p className="pt-5 text-[12.5px] font-semibold uppercase tracking-[0.2em] text-accent">{item.label}</p>
                    <ul className="pb-3 pt-1">
                      {item.children.map((c) => (
                        <li key={c.href}><Link href={c.href} className="flex items-center justify-between py-2.5 font-serif text-[1.45rem] text-ink">{c.label}<Icon name="arrow" className="h-4 w-4 text-soft" /></Link></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={item.href} className="block py-4 font-serif text-[1.45rem] text-ink">{item.label}</Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-7 grid gap-3">
            <QuoteButton formKey={settings.headerCta.formKey} className="btn w-full">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-ghost w-full">{settings.phone}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
