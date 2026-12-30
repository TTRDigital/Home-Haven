"use client";

import { useState } from "react";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";
import { useLightbox } from "@/components/ui/Lightbox";

/**
 * Gallery showcase: one large photo with a counter and arrows, and a strip of small photos to
 * pick from. A tap on the large photo opens it full screen (arrows, swipe, Escape).
 */
export function GalleryGrid({ images, head }: { images: ImgT[]; head: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const { open, box } = useLightbox(images);
  const n = images.length;
  const step = (d: number) => setActive((i) => (i + d + n) % n);
  const two = (x: number) => String(x).padStart(2, "0");
  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-rule bg-white text-ink transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-onaccent";
  return (
    <>
      <div className="flex items-end justify-between gap-6">
        {head}
        <div className="flex items-center gap-4 pb-2">
          <p className="hidden font-serif text-[2rem] leading-none text-ink tabular-nums sm:block" aria-live="polite">{two(active + 1)} <span className="text-[1rem] text-soft">/ {two(n)}</span></p>
          <button type="button" className={arrow} onClick={() => step(-1)} aria-label="Previous photo"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button>
          <button type="button" className={arrow} onClick={() => step(1)} aria-label="Next photo"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
        </div>
      </div>
      <button type="button" onClick={() => open(active)} className="frame group relative mt-10 block aspect-[4/3] w-full md:aspect-[16/8] md:!rounded-[36px]" aria-label={images[active].alt} data-unveil="">
        {images.map((im, i) => (
          <Img key={im.src} image={im} fill sizes="(min-width: 1280px) 1200px, (max-width: 767px) 80vw, 100vw" className={`object-cover transition-[opacity,transform] duration-[900ms] ease-out ${i === active ? "opacity-100 scale-100" : "opacity-0 scale-[1.04]"}`} />
        ))}
        <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 md:bottom-7 md:left-7 md:right-7">
          <span className="rounded-full bg-white/90 px-5 py-2.5 text-left text-[14px] font-medium text-ink backdrop-blur">{images[active].alt}</span>
          <span aria-hidden="true" className="hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:scale-110 sm:grid">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></svg>
          </span>
        </span>
      </button>
      <ul className="mt-3 grid gap-2 md:mt-[18px] md:gap-[18px]" style={{ gridTemplateColumns: `repeat(${Math.max(images.length, 4)}, minmax(0, 1fr))` }}>
        {images.map((im, i) => (
          <li key={im.src}>
            <button type="button" onClick={() => setActive(i)} aria-label={im.alt} aria-current={i === active} className={`frame relative block aspect-square w-full !rounded-[14px] transition-opacity duration-300 md:aspect-[4/3] md:!rounded-[20px] ${i === active ? "opacity-100 ring-2 ring-ink ring-offset-2 ring-offset-white" : "opacity-60 hover:opacity-100"}`}>
              <Img image={im} fill sizes="(min-width: 768px) 200px, 12vw" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {box}
    </>
  );
}
