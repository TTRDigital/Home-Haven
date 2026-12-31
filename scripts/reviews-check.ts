// Checks the Google reviews setup with a real call: npm run reviews:check (needs GOOGLE_PLACES_API_KEY in the environment).
// Prints the place ID, the rating and count, and each review's name and stars. Never prints the key.
import { findPlaceId, placesReviews } from "../lib/reviews/places.ts";

const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
if (!key) { console.error("GOOGLE_PLACES_API_KEY is not set. Nothing was tested."); process.exit(1); }
const business = { query: "Home Haven Roofing and Restoration, Hamden, CT", phone: "+12035073686" };
const placeId = process.env.GOOGLE_PLACE_ID?.trim() || (await findPlaceId(key, business.query, business.phone));
const data = await placesReviews({ key, placeId, ...business });
console.log(`Place ID: ${placeId} (phone matches the site)`);
console.log(`Rating ${data.rating}, ${data.count} reviews, ${data.mapsUrl}`);
for (const r of data.reviews) console.log(`- ${r.stars} stars, ${r.name}, ${r.date}: ${r.text.slice(0, 80)}`);
