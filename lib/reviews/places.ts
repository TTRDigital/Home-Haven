/**
 * Google reviews, read from Places API (New), Place Details. Server only: the key never reaches the browser.
 * Google returns at most five reviews, ordered by relevance. Nothing here is stored: Google's terms allow
 * keeping the place ID only, so every call asks Google again.
 *
 * To move to the Business Profile API later, write another function with the same return shape
 * (ReviewsData) and switch on GOOGLE_REVIEWS_SOURCE in lib/reviews/index.ts. Nothing else changes.
 */
export type Review = { name: string; profileUrl?: string; photoUrl?: string; stars: number; date?: string; text: string; url?: string };
export type ReviewsData = { source: "google" | "widget" | "fallback"; rating?: number; count?: number; mapsUrl?: string; reviews: Review[] };

const API = "https://places.googleapis.com/v1";
const FIELDS = "id,displayName,rating,userRatingCount,reviews,googleMapsUri,nationalPhoneNumber,internationalPhoneNumber";
const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);
const https = (v: unknown) => { const s = str(v); return s && /^https:\/\//i.test(s) ? s : undefined; };

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === "object" ? (v as Raw) : {});

/** Turns Google's answer into what the page shows. Words, names and stars are passed through untouched. */
export function fromPlaces(place: unknown, expectedPhone: string): ReviewsData {
  const p = obj(place);
  // The place must be this business: its phone has to match the site's phone before anything is shown.
  const phones = [digits(p.nationalPhoneNumber), digits(p.internationalPhoneNumber)].filter(Boolean);
  if (!phones.includes(digits(expectedPhone))) throw new Error("Place phone does not match the business phone");
  const list = Array.isArray(p.reviews) ? p.reviews : [];
  return {
    source: "google",
    rating: typeof p.rating === "number" ? p.rating : undefined,
    count: typeof p.userRatingCount === "number" ? p.userRatingCount : undefined,
    mapsUrl: https(p.googleMapsUri),
    reviews: list.map((r): Review => {
      const rv = obj(r);
      const by = obj(rv.authorAttribution);
      return {
        name: str(by.displayName) || "",
        profileUrl: https(by.uri),
        photoUrl: https(by.photoUri),
        stars: Math.max(0, Math.min(5, Math.round(Number(rv.rating) || 0))),
        date: str(rv.relativePublishTimeDescription),
        // The words as the customer wrote them (originalText), not Google's translation
        text: str(obj(rv.originalText).text) || str(obj(rv.text).text) || "",
        url: https(rv.googleMapsUri),
      };
    }).filter((r) => r.name && r.stars > 0),
  };
}

async function call(path: string, key: string, mask: string, init: RequestInit = {}): Promise<unknown> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": mask },
  });
  if (!res.ok) throw new Error(`Places API ${res.status}`);
  return res.json();
}

// The place ID is the one thing Google lets a site keep, so it is looked up once per server instance.
let foundId: string | undefined;

/** Finds the business by name and phone when GOOGLE_PLACE_ID is not set. Only a place whose phone matches is accepted. */
export async function findPlaceId(key: string, query: string, expectedPhone: string): Promise<string> {
  if (foundId) return foundId;
  const data = obj(await call("/places:searchText", key, "places.id,places.nationalPhoneNumber,places.internationalPhoneNumber", { method: "POST", body: JSON.stringify({ textQuery: query }) }));
  const match = (Array.isArray(data.places) ? data.places : []).map(obj).find((p) => [digits(p.nationalPhoneNumber), digits(p.internationalPhoneNumber)].includes(digits(expectedPhone)));
  if (!match || !str(match.id)) throw new Error("No place with the business phone was found");
  foundId = match.id as string;
  return foundId;
}

export async function placesReviews(opts: { key: string; placeId?: string; query: string; phone: string }): Promise<ReviewsData> {
  const id = opts.placeId || (await findPlaceId(opts.key, opts.query, opts.phone));
  if (!/^[\w-]+$/.test(id)) throw new Error("Bad place ID");
  return fromPlaces(await call(`/places/${id}`, opts.key, FIELDS), opts.phone);
}
