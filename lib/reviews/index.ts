import fallback from "@/content/google-reviews-fallback.json";
import { placesReviews, type Review, type ReviewsData } from "./places";
import { widgetReviews } from "./widget";

export type { Review, ReviewsData };

/** Shown when Google cannot be reached. Its dates were relative to the day it was saved, so they are left out. */
export function fallbackReviews(): ReviewsData {
  const list = (fallback.reviews as { name?: string; stars?: number; text?: string }[]).filter((r) => r.name && r.stars);
  return { source: "fallback", rating: fallback.rating, count: fallback.count, reviews: list.map((r) => ({ name: r.name!, stars: Math.round(r.stars!), text: r.text || "" })) };
}

/** The reviews for the page: Google's live answer, or the saved fallback (with the error logged) when that fails. */
export async function getReviews(business: { name: string; town: string; phone: string; widgetId?: string }): Promise<ReviewsData> {
  // First choice: the company's own reputation tool, which already holds its Google reviews
  if (business.widgetId) {
    try {
      return await widgetReviews(business.widgetId);
    } catch (err) {
      console.error("[reviews] Review widget request failed:", err instanceof Error ? err.message : "unknown error");
    }
  }
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return fallbackReviews();
  try {
    // Only one source today. GOOGLE_REVIEWS_SOURCE is where the Business Profile API would be chosen.
    return await placesReviews({ key, placeId: process.env.GOOGLE_PLACE_ID?.trim() || undefined, query: `${business.name}, ${business.town}`, phone: business.phone });
  } catch (err) {
    console.error("[reviews] Google request failed, showing the fallback:", err instanceof Error ? err.message : "unknown error");
    return fallbackReviews();
  }
}
