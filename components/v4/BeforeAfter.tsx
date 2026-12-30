"use client";

import { useState } from "react";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";

export type Pair = { before: ImgT; after: ImgT; caption?: string; placeholder?: boolean };

/** One before-and-after pair: drag the handle (or use the arrow keys) to wipe between the two photos. */
function Slider({ pair }: { pair: Pair }) {
  const [pos, setPos] = useState(50);
  const tag = "absolute top-3 rounded-full bg-night/85 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-white";
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-coal ring-1 ring-white/10">
        <Img image={pair.after} fill sizes="(min-width: 1024px) 400px, 60vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Img image={pair.before} fill sizes="(min-width: 1024px) 400px, 60vw" className="object-cover" style={pair.placeholder ? { filter: "grayscale(1) brightness(0.6) contrast(0.85)" } : undefined} />
        </div>
        <span className={`${tag} left-3`}>Before</span>
        <span className={`${tag} right-3 !bg-accent`}>After</span>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-night shadow-lg">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
          </span>
        </span>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      {pair.caption && <figcaption className="mt-3 font-serif text-[15px] font-semibold text-white">{pair.caption}</figcaption>}
    </figure>
  );
}

export function BeforeAfter({ pairs }: { pairs: Pair[] }) {
  return (
    <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:mt-12 [&::-webkit-scrollbar]:hidden">
      {pairs.map((p, i) => <li key={i} className="w-[84%] shrink-0 snap-center md:w-auto"><Slider pair={p} /></li>)}
    </ul>
  );
}
