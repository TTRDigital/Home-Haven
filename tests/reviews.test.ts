import test from "node:test";
import assert from "node:assert/strict";
import { fromPlaces } from "../lib/reviews/places.ts";

// Shaped like Google's documented Place Details (New) answer. Not a real response: the names and words are test data.
const place = {
  id: "ChIJtest", displayName: { text: "Test Business" }, rating: 4.8, userRatingCount: 11, googleMapsUri: "https://maps.google.com/?cid=1",
  nationalPhoneNumber: "(203) 507-3686", internationalPhoneNumber: "+1 203-507-3686",
  reviews: [
    { rating: 5, relativePublishTimeDescription: "2 weeks ago", text: { text: "Translated" }, originalText: { text: "<b>Great</b> & fast" }, authorAttribution: { displayName: "TEST A", uri: "https://www.google.com/maps/contrib/1", photoUri: "https://lh3.googleusercontent.com/a/x" }, googleMapsUri: "https://www.google.com/maps/reviews/1" },
    { rating: 4, authorAttribution: { displayName: "TEST B", uri: "javascript:alert(1)" } },
    { rating: 5, text: { text: "No author" }, authorAttribution: {} },
  ],
};

test("Google's answer is passed through untouched: name, stars, date and the customer's own words", () => {
  const d = fromPlaces(place, "+12035073686");
  assert.equal(d.source, "google");
  assert.equal(d.rating, 4.8);
  assert.equal(d.count, 11);
  assert.equal(d.reviews.length, 2);
  assert.deepEqual(d.reviews[0], { name: "TEST A", profileUrl: "https://www.google.com/maps/contrib/1", photoUrl: "https://lh3.googleusercontent.com/a/x", stars: 5, date: "2 weeks ago", text: "<b>Great</b> & fast", url: "https://www.google.com/maps/reviews/1" });
});

test("a review with no words keeps its name and stars, and a link that is not https is dropped", () => {
  const r = fromPlaces(place, "+12035073686").reviews[1];
  assert.equal(r.text, "");
  assert.equal(r.stars, 4);
  assert.equal(r.profileUrl, undefined);
});

test("a place whose phone is not the business's phone is refused", () => {
  assert.throws(() => fromPlaces({ ...place, nationalPhoneNumber: "(203) 555-0100", internationalPhoneNumber: "+1 203-555-0100" }, "+12035073686"));
});

test("the review widget's page is read into name, stars, date and the full words", async () => {
  const { fromWidget } = await import("../lib/reviews/widget.ts");
  const html = `<div itemprop="aggregateRating" itemscope itemtype="https://schema.org/AggregateRating" data-v-1><div itemprop="ratingValue" data-v-1>5.00</div><div itemprop="reviewCount" data-v-1>11</div></div>
<div itemscope itemtype="https://schema.org/Review" class="hidden"><div itemprop="itemReviewed"><span itemprop="name">Biz</span></div><div itemprop="reviewRating"><div data-v-2 itemprop="ratingValue">5</div></div><div itemprop="author" itemscope><div itemprop="name" data-v-2>TEST A</div></div><div itemprop="datePublished">2026-12-19T13:05:31.799Z</div><div itemprop="reviewBody">Couldn&#39;t be happier &amp; more</div></div>`;
  const d = fromWidget(html);
  assert.equal(d.rating, 5);
  assert.equal(d.count, 11);
  assert.deepEqual(d.reviews, [{ name: "TEST A", stars: 5, date: "Dec 19, 2026", text: "Couldn't be happier & more" }]);
  assert.throws(() => fromWidget("<html></html>"));
});
