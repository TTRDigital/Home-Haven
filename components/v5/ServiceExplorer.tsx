"use client";

import Link from "next/link";
import { useState } from "react";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";

export type ExplorerItem = { href: string; title: string; text: string; photo: ImgT | null };
const two = (n: number) => String(n).padStart(2, "0");

/**
 * Every service in one place. Desktop: the names in a list on the left; pointing at one shows its
 * photo and opening words on the right. Phones: the same services as cards you swipe sideways.
 */
export function ServiceExplorer({ items, head }: { items: ExplorerItem[]; head: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const cur = items[active] || items[0];
  if (!cur) return null;
  return (
    <section className="on-dark section overflow-hidden bg-coal">
      <div className="wrap">
        {head}
        {/* Desktop */}
        <div className="mt-10 hidden grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:grid">
          <ul className="border-t border-white/12">
            {items.map((it, i) => (
              <li key={it.href} className="border-b border-white/12">
                <Link href={it.href} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className={`group flex items-center gap-5 py-[18px] transition-[padding] duration-300 ${i === active ? "pl-3" : ""}`}>
                  <span className={`font-serif text-[12px] font-semibold tracking-[0.1em] transition-colors ${i === active ? "text-sand" : "text-white/40"}`} aria-hidden="true">{two(i + 1)}</span>
                  <span className={`font-serif text-[1.55rem] font-semibold leading-tight tracking-[-0.03em] transition-colors duration-300 ${i === active ? "text-white" : "text-white/55"}`}>{it.title}</span>
                  <span className={`ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full transition-all duration-300 ${i === active ? "bg-accent text-onaccent" : "text-white/40"}`} aria-hidden="true"><Icon name="arrow" className="h-4 w-4" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="relative isolate min-h-[520px] overflow-hidden rounded-[26px] bg-night ring-1 ring-white/10">
            {items.map((it, i) => it.photo && (
              <div key={it.href} className={`absolute inset-0 -z-10 transition-all duration-700 ${i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} aria-hidden="true">
                <Img image={{ ...it.photo, alt: "" }} fill sizes="(min-width: 1024px) 700px, 10vw" className="object-cover" />
              </div>
            ))}
            {!cur.photo && <span aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/50 to-transparent" />
            <div key={active} className="fade-up absolute inset-x-0 bottom-0 p-10">
              <span className="mb-4 block h-1 w-12 rounded-full bg-accent" aria-hidden="true" />
              <p className="font-serif text-[2.6rem] font-semibold leading-none tracking-[-0.04em] text-white">{cur.title}</p>
              {cur.text && <p className="mt-4 line-clamp-3 max-w-[36rem] text-[16px] leading-relaxed text-white/85">{cur.text}</p>}
            </div>
          </div>
        </div>
        {/* Phones and tablets */}
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] md:-mx-10 md:px-10 lg:hidden [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => (
            <li key={it.href} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
              <Link href={it.href} className="relative isolate flex h-[340px] flex-col justify-end overflow-hidden rounded-[22px] bg-night p-6 ring-1 ring-white/10">
                {it.photo ? <Img image={{ ...it.photo, alt: "" }} fill sizes="(min-width: 640px) 46vw, 50vw" className="-z-20 object-cover" /> : <span aria-hidden="true" className="absolute -right-16 -top-16 -z-20 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />}
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/55 to-night/5" />
                <span className="absolute left-6 top-6 font-serif text-[12px] font-semibold tracking-[0.1em] text-white/80" aria-hidden="true">{two(i + 1)} / {two(items.length)}</span>
                <span className="mb-3 block h-1 w-9 rounded-full bg-accent" aria-hidden="true" />
                <span className="font-serif text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-white">{it.title}</span>
                {it.text && <span className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-white/80">{it.text}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
