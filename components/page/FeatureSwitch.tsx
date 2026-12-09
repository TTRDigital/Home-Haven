"use client";

import { useEffect, useRef, useState } from "react";

export type SwitchItem = { key: string; title: React.ReactNode; body: React.ReactNode };

const WAIT_MS = 5200;

/**
 * Animated feature switch for a group of text-heavy sections: the headings sit on the left, the
 * open one's words on the right (under its heading on phones). It moves on by itself while on
 * screen until someone picks a heading; the line under the open heading shows the wait.
 * Every section's words stay in the page for search engines and screen readers.
 */
export function FeatureSwitch({ items }: { items: SwitchItem[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Runs by itself only on wide screens, while visible, and never with reduced motion
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(min-width: 1024px)").matches) return;
    let picked = false;
    const stop = () => { picked = true; setAuto(false); };
    el.addEventListener("pointerdown", stop);
    el.addEventListener("keydown", stop);
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !picked), { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); el.removeEventListener("pointerdown", stop); el.removeEventListener("keydown", stop); };
  }, []);
  useEffect(() => {
    if (!auto || paused) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % items.length), WAIT_MS);
    return () => clearTimeout(t);
  }, [auto, paused, active, items.length]);

  return (
    <div
      ref={root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16"
      style={{ gridTemplateRows: `repeat(${items.length}, auto) 1fr` }}
    >
      {items.map((it, i) => {
        const on = i === active;
        return (
          <div key={it.key} className="lg:contents">
            <div className="relative border-t border-rule last:border-b lg:col-start-1 lg:last:border-b-0" style={{ gridRow: i + 1 }}>
              <h2 className="h3 lg:!text-[1.85rem]">
                <button type="button" aria-expanded={on} aria-controls={`fs-${it.key}`} onClick={() => setActive(i)} className={`group flex w-full items-baseline gap-5 py-6 text-left transition-colors duration-300 lg:py-7 ${on ? "text-ink" : "text-soft hover:text-ink"}`}>
                  <span className="w-7 shrink-0 font-sans text-[12.5px] font-semibold tracking-[0.18em]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">{it.title}</span>
                  <svg viewBox="0 0 12 8" className={`h-2 w-3 shrink-0 self-center transition-transform duration-300 lg:hidden ${on ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 1l5 5 5-5" /></svg>
                </button>
              </h2>
              {on && <span key={`${active}-${auto && !paused}`} aria-hidden="true" className="absolute inset-x-0 -top-px hidden h-px origin-left bg-ink lg:block" style={auto && !paused ? { animation: `fill-line ${WAIT_MS}ms linear both` } : undefined} />}
            </div>
            <div id={`fs-${it.key}`} hidden={!on} className="pb-8 lg:col-start-2 lg:pb-0" style={{ gridRow: `1 / span ${items.length + 1}` }}>
              <div className="panel-in card h-full bg-white p-6 sm:p-9 lg:p-12">{it.body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
