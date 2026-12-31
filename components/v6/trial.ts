import type { Img } from "@/lib/types";

/**
 * TRIAL ONLY, /v6 on staging. These pictures (public/images/site/trial-*.webp) come from the reference
 * site pinedasroofing.com and show that company's jobs, not Home Haven's. TTR asked for them to judge the
 * layout with real job photos in place. They must be replaced with Home Haven's own photos, and this
 * file and the trial-* files deleted, before anything from /v6 goes to the live domain.
 */
const pic = (name: string, alt: string, width = 1920, height = 1440): Img => ({ src: `/images/site/trial-${name}.webp`, alt, width, height });

export const TRIAL_HERO = pic("hero", "Aerial view of a crew installing a new shingle roof");
/** By page path: the banner photo and the service card photo. */
export const TRIAL_PAGE: Record<string, Img> = {
  "/new-page": pic("replace", "Aerial view of a roof replacement in progress"),
  "/roof-repairs": pic("repair", "Roofer repairing shingles near a roof ridge"),
  "/gutters": pic("gutters", "Aluminum gutter along a shingle roof edge"),
  "/siding": pic("siding", "Siding wall meeting a shingle roof"),
};
export const TRIAL_PAIRS = ["edgewater", "glen-burnie", "parkville", "towson"].map((n) => ({
  before: pic(`ba-${n}-before`, "Roof before replacement"),
  after: pic(`ba-${n}-after`, "Roof after replacement"),
}));
