"use client";

import { QuoteButton } from "@/components/forms/QuoteDialog";

/** Phone bottom bar: Call and the main action, always within reach. */
export function MobileBar({ phoneE164, ctaLabel, formKey }: { phoneE164: string; ctaLabel: string; formKey?: string }) {
  return (
    <div className="on-dark fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1.5fr] gap-2.5 border-t border-white/10 bg-night/92 px-3.5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl md:hidden print:hidden">
      <a href={`tel:${phoneE164}`} className="btn btn-ghost !h-[48px] !px-4">Call</a>
      <QuoteButton formKey={formKey} className="btn !h-[48px] !px-4">{ctaLabel}</QuoteButton>
    </div>
  );
}
