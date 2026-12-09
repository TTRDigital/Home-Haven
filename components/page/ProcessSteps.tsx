"use client";

import { useEffect, useRef, useState } from "react";

export type Step = { key: string; title?: string; text?: React.ReactNode };

/**
 * A process as numbered steps: the heading and a step counter stay in view (sticky card) while
 * the steps scroll past; the step nearest the middle of the screen is the lit one.
 */
export function ProcessSteps({ head, steps }: { head: React.ReactNode; steps: Step[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      // A thin band across the middle of the screen: whichever step crosses it is the current one
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  const n = steps.length;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div className="lg:sticky lg:top-[128px] lg:self-start">
        {head}
        <div className="mt-9 hidden items-center gap-5 lg:flex" aria-hidden="true">
          <span className="font-serif text-[3.4rem] leading-none text-ink tabular-nums">{String(active + 1).padStart(2, "0")}</span>
          <span className="relative h-px flex-1 bg-rule"><span className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-500 ease-out" style={{ width: `${((active + 1) / n) * 100}%` }} /></span>
          <span className="text-[12.5px] font-semibold tracking-[0.18em] text-soft">{String(n).padStart(2, "0")}</span>
        </div>
      </div>
      <ol className="grid gap-4">
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.key} data-i={i} ref={(el) => { refs.current[i] = el; }} data-reveal="" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
              <div className={`card flex gap-5 p-6 transition-[border-color,box-shadow,background-color] duration-500 sm:gap-7 sm:p-8 ${on ? "lg:border-ink/70 lg:shadow-[0_24px_50px_-36px_rgb(43_45_47/0.55)]" : ""}`}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border text-[13px] font-semibold tracking-[0.08em] transition-colors duration-500 ${on ? "lg:border-accent lg:bg-accent lg:text-white" : ""} border-rule text-ink`}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  {s.title && <h3 className="h3">{s.title}</h3>}
                  {s.text && <div className="mt-2">{s.text}</div>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
