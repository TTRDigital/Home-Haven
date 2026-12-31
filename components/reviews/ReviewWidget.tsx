"use client";

import Script from "next/script";

/**
 * The company's review widget from its reputation tool (GoHighLevel): the real reviews, kept up to date
 * by that tool. It is a frame from another site, so its inner look is set in the tool; here it only
 * gets a card to sit in. The tool's script sizes the frame to its content.
 */
export function ReviewWidget({ id, title }: { id: string; title: string }) {
  return (
    <div className="mt-7 overflow-hidden rounded-[12px] border border-white/12 bg-white p-2 lg:p-4">
      <iframe className="lc_reviews_widget block" src={`https://reputationhub.site/reputation/widgets/review_widget/${id}`} title={title} loading="lazy" style={{ minWidth: "100%", width: "100%", minHeight: 420, border: 0 }} />
      <Script src="https://reputationhub.site/reputation/assets/review-widget.js" strategy="lazyOnload" />
    </div>
  );
}
