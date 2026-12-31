import type { SiteSettings } from "@/lib/types";
import { GoogleReviews } from "@/components/reviews/GoogleReviews";

/** The home page's Reviews section, shared by the versions that have no layout of their own for it. */
export function ReviewsSection({ settings }: { settings: SiteSettings }) {
  if (!settings.google) return null;
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <h2 className="h2" data-reveal="">Reviews</h2>
        <GoogleReviews tone="light" row profileUrl={settings.google.profileUrl} reviewUrl={settings.google.reviewUrl} />
      </div>
    </section>
  );
}
