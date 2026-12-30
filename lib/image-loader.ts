/**
 * Picks the right-sized copy of a picture for the slot and screen asking for it, so a phone never
 * downloads the full-size file. Site photos have ready-made copies (scripts/image-sizes.py);
 * Sanity pictures are resized by Sanity's image CDN; anything else is served as it is.
 * Used instead of the host's image service, which shows nothing behind a preview login or over quota.
 */
const WIDTHS = [160, 320, 480, 768, 1080, 1536];

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  const local = src.match(/^\/images\/site\/([^/]+)\.webp$/);
  if (local) return `/images/site/sized/${local[1]}-${WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1]}.webp`;
  if (src.startsWith("https://cdn.sanity.io/")) return `${src}${src.includes("?") ? "&" : "?"}w=${width}&q=${quality || 70}&auto=format&fit=max`;
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
