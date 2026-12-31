import type { Review, ReviewsData } from "./places.ts";

/**
 * The company's reviews as its reputation tool publishes them for its review widget (the newest five,
 * with the overall rating and count). Read on the server so the site can draw them in its own cards
 * and colours instead of the tool's frame. Names, stars, dates and words are passed through untouched.
 */
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()] ?? m));
const prop = (html: string, name: string) => { const m = html.match(new RegExp(`itemprop="${name}"[^>]*>([\\s\\S]*?)</div>`)); return m ? decode(m[1].replace(/<[^>]+>/g, "")).trim() : ""; };

export function fromWidget(html: string): ReviewsData {
  const [head, ...blocks] = html.split('itemtype="https://schema.org/Review"');
  const reviews = blocks.map((b): Review => {
    // The first name in a review block is the business; the author's name sits inside the author item
    const author = b.slice(b.indexOf('itemprop="author"'));
    const when = new Date(prop(b, "datePublished"));
    return {
      name: prop(author, "name"),
      stars: Math.max(0, Math.min(5, Math.round(Number(prop(b, "ratingValue")) || 0))),
      date: Number.isNaN(when.getTime()) ? undefined : when.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }),
      text: prop(b, "reviewBody"),
    };
  }).filter((r) => r.name && r.stars > 0);
  const agg = head.slice(head.indexOf("schema.org/AggregateRating"));
  const rating = Number(prop(agg, "ratingValue"));
  const count = Number(prop(agg, "reviewCount"));
  if (!reviews.length) throw new Error("No reviews found in the widget page");
  return { source: "widget", rating: rating > 0 ? rating : undefined, count: count > 0 ? count : undefined, reviews };
}

export async function widgetReviews(id: string): Promise<ReviewsData> {
  if (!/^[\w-]+$/.test(id)) throw new Error("Bad widget ID");
  // Refreshed at most once an hour, not on every visit
  const res = await fetch(`https://reputationhub.site/reputation/widgets/review_widget/${id}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Review widget ${res.status}`);
  return fromWidget(await res.text());
}
