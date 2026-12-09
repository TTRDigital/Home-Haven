"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { FormDef } from "@/lib/types";
import { LeadForm } from "./LeadForm";
import { Icon } from "@/components/ui/Icon";
import { clearQueuedQuote, readyForQuotes } from "@/lib/early-quote";

type Ctx = { open: (formKey?: string) => void };
const QuoteCtx = createContext<Ctx>({ open: () => {} });
export const useQuote = () => useContext(QuoteCtx);

/** The quote pop-up: the live site's contact form in a dialog, opened by every "Get Free Quote" button. */
export function QuoteProvider({ forms, heading, phone, children }: { forms: FormDef[]; heading: string; phone: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormDef | null>(null);
  const open = useCallback((key?: string) => setForm(forms.find((x) => x.formKey === key) || forms[0] || null), [forms]);
  useEffect(() => {
    if (form && ref.current && !ref.current.open) ref.current.showModal();
  }, [form]);
  // A tap that came before the scripts were ready (lib/early-quote.ts): open that form now
  useEffect(() => {
    const queued = readyForQuotes();
    if (queued === undefined) return;
    const t = setTimeout(() => { clearQueuedQuote(); open(queued || undefined); }, 0);
    return () => clearTimeout(t);
  }, [open]);
  return (
    <QuoteCtx.Provider value={{ open }}>
      {children}
      <dialog
        ref={ref}
        aria-labelledby="quote-title"
        onClose={() => setForm(null)}
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        className="m-auto max-h-[92dvh] w-[min(640px,calc(100vw-24px))] overflow-y-auto rounded-[28px] bg-white p-0 text-body shadow-[0_40px_100px_-40px_rgb(43_45_47/0.6)]"
      >
        {form && (
          <div className="p-6 sm:p-10">
            <div className="mb-7 flex items-start justify-between gap-6">
              <p id="quote-title" className="h2 !text-[2.1rem]">{heading}</p>
              <button type="button" onClick={() => ref.current?.close()} className="-mr-1 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors hover:border-ink" aria-label="Close">
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <LeadForm key={form.formKey} form={form} phone={phone} />
          </div>
        )}
      </dialog>
    </QuoteCtx.Provider>
  );
}

export function QuoteButton({ formKey, className, children }: { formKey?: string; className?: string; children: React.ReactNode }) {
  const { open } = useQuote();
  return (
    <button type="button" className={className} data-quote={formKey || ""} onClick={() => open(formKey)}>
      {children}
    </button>
  );
}
