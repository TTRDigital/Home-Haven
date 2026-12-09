"use client";

import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";
import { useLightbox } from "@/components/ui/Lightbox";

/** Photo grid: a tap on a photo opens it full screen (arrows, swipe, Escape). */
export function GalleryGrid({ images }: { images: ImgT[] }) {
  const { open, box } = useLightbox(images);
  // First and fourth photos are wide, so six photos make two even rows on a desktop
  const span = (i: number) => (i % 4 === 0 ? "lg:col-span-3" : i % 4 === 1 ? "lg:col-span-2" : i % 4 === 2 ? "lg:col-span-2" : "lg:col-span-3");
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-5">
        {images.map((im, i) => (
          <li key={im.src} className={`${span(i)} ${images.length % 2 && i === images.length - 1 ? "col-span-2" : ""}`} data-reveal="" style={{ "--d": `${(i % 3) * 70}ms` } as React.CSSProperties}>
            <button type="button" onClick={() => open(i)} className="frame group relative block aspect-[4/3] w-full lg:aspect-auto lg:h-[340px]" aria-label={im.alt || `Photo ${i + 1}`}>
              <Img image={im} fill sizes="(min-width: 1024px) 45vw, 50vw" className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]" />
              <span aria-hidden="true" className="absolute bottom-4 right-4 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-white text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></svg>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {box}
    </>
  );
}
