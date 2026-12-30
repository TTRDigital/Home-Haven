"use client";

import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";
import { useLightbox } from "@/components/ui/Lightbox";

/** Gallery as a block of photos, the first one large. A tap opens a photo full screen. */
export function Mosaic({ images }: { images: ImgT[] }) {
  const { open, box } = useLightbox(images);
  const n = images.length;
  const left = (n - 1 - 4 + 400) % 4; // photos in the last desktop row, after the large one and the four beside it
  const span = (i: number) => {
    if (i === 0) return "col-span-2 row-span-2";
    const last = i === n - 1;
    const wide = (left === 2 && i >= n - 2) || (left === 3 && last) ? "lg:col-span-2" : left === 1 && last ? "lg:col-span-4" : "";
    return `${last && n % 2 === 0 ? "max-lg:col-span-2" : ""} ${wide}`;
  };
  return (
    <>
      <ul className="mt-8 grid auto-rows-[130px] grid-cols-2 gap-2.5 sm:auto-rows-[200px] lg:mt-12 lg:auto-rows-[230px] lg:grid-cols-4 lg:gap-4">
        {images.map((im, i) => (
          <li key={im.src} className={span(i)}>
            <button type="button" onClick={() => open(i)} aria-label={im.alt} className="group relative block h-full w-full overflow-hidden rounded-[14px] bg-tint">
              <Img image={im} fill sizes={i === 0 ? "(min-width: 1024px) 620px, 60vw" : "(min-width: 1024px) 320px, 34vw"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {box}
    </>
  );
}
