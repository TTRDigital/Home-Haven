"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Row = { key: string; title?: string; body?: React.ReactNode };
const two = (n: number) => String(n).padStart(2, "0");

/**
 * A list read one row at a time: the rows scroll normally and the one in the middle of the screen is
 * raised as a white card while the others stay quiet. The pinned card beside the list carries the
 * logo mark with the number and name of the row you are on. Nothing is pinned taller than the window.
 */
export function StepList({ rows, head }: { rows: Row[]; head: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const els = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    els.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="wrap section">
      <div className="mx-auto max-w-3xl text-center">{head}</div>
      <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-16">
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-[6.5rem]">
            <div className="relative isolate flex h-[min(calc(100svh-8.5rem),600px)] flex-col justify-between overflow-hidden rounded-[32px] bg-night p-8 text-white shadow-[0_40px_80px_-40px_rgb(12_16_19/0.7)]" aria-hidden="true">
              <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(60% 55% at 50% 42%, color-mix(in srgb, var(--color-accent) 22%, transparent), transparent 70%)" }} />
              <p key={`n${active}`} className="fade-up text-[12px] font-bold uppercase tracking-[0.22em] text-sand">{two(active + 1)} / {two(rows.length)}</p>
              <div className="flex flex-1 items-center justify-center">
                <Image src="/images/brand/mark-light.png" alt="" width={397} height={263} unoptimized className="h-auto w-[58%] max-w-[250px] drop-shadow-[0_20px_40px_rgb(0_0_0/0.5)]" />
              </div>
              <div>
                <div key={`t${active}`} className="fade-up line-clamp-3 font-serif text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.03em]">{rows[active]?.title || rows[active]?.body}</div>
                <div className="mt-5 flex gap-2">
                  {rows.map((r, i) => <span key={r.key} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-accent" : "bg-white/25"}`} />)}
                </div>
              </div>
            </div>
          </div>
        </div>
        <ol className="grid gap-3 lg:col-span-7 lg:py-[8svh]">
          {rows.map((r, i) => {
            const on = i === active;
            return (
              <li key={r.key} data-i={i} ref={(el) => { els.current[i] = el; }} className={`grid grid-cols-[3.25rem_1fr] items-center gap-x-5 rounded-[22px] p-5 transition-[background-color,box-shadow,opacity] duration-500 sm:p-6 ${on ? "bg-white opacity-100 shadow-[0_18px_40px_-26px_rgb(12_16_19/0.45)] ring-1 ring-rule" : "bg-white lg:bg-transparent lg:opacity-55"}`}>
                <span className={`flex h-[3.25rem] w-[3.25rem] items-center justify-center self-start rounded-full font-serif text-[15px] font-semibold transition-colors duration-500 ${on ? "bg-accent text-onaccent" : "bg-tint text-ink ring-1 ring-rule"}`} aria-hidden="true">{two(i + 1)}</span>
                <div>
                  {r.title ? <h3 className="h3">{r.title}</h3> : <div className="h3">{r.body}</div>}
                  {r.title && r.body && <div className="mt-2 text-[15px] leading-[1.75] text-body">{r.body}</div>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/**
 * Reasons as a checklist that ticks itself as the page scrolls: each circle fills with a check once it
 * passes the middle of the screen, and the ring beside the list counts them.
 */
export function Checklist({ rows, head, foot }: { rows: Row[]; head: React.ReactNode; foot?: React.ReactNode }) {
  const [done, setDone] = useState(0);
  const els = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    let queued = false;
    const run = () => { queued = false; const line = window.innerHeight * 0.66; setDone(els.current.filter((el) => el && el.getBoundingClientRect().top < line).length); };
    const on = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [rows.length]);

  const r = 88;
  const c = 2 * Math.PI * r;
  return (
    <div className="wrap section grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[6.5rem]">
          {head}
          <div className="relative mt-9 hidden h-[170px] w-[170px] lg:block" aria-hidden="true">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="6" />
              <circle cx="100" cy="100" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - done / Math.max(1, rows.length))} className="transition-[stroke-dashoffset] duration-700 ease-out" />
            </svg>
            <p className="absolute inset-0 flex flex-col items-center justify-center font-serif font-semibold text-white">
              <span className="text-[3.2rem] leading-none tracking-[-0.04em]">{two(done)}</span>
              <span className="mt-1 text-[14px] text-white/70">/ {two(rows.length)}</span>
            </p>
          </div>
        </div>
      </div>
      <div className="lg:col-span-7 lg:self-center">
        <ol className="grid gap-1.5">
          {rows.map((it, i) => {
            const on = i < done;
            return (
              <li key={it.key} ref={(el) => { els.current[i] = el; }} className={`grid grid-cols-[2.25rem_1fr] items-center gap-x-4 rounded-[18px] px-5 py-5 transition-[background-color,opacity] duration-500 sm:px-6 ${i === done - 1 ? "bg-white/[0.07]" : ""} ${on ? "opacity-100" : "opacity-55"}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-500 ${on ? "bg-accent text-onaccent" : "ring-[1.5px] ring-white/40"}`} aria-hidden="true">
                  <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3 8.5l3 3 7-7" /></svg>
                </span>
                <div className="font-serif text-[clamp(1.15rem,1.05rem+0.5vw,1.45rem)] font-semibold leading-tight tracking-[-0.02em] text-white">{it.body}</div>
              </li>
            );
          })}
        </ol>
        {foot}
      </div>
    </div>
  );
}
