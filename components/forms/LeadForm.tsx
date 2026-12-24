"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { FormDef } from "@/lib/types";
import { readAttribution } from "@/lib/attribution";
import { takeOverForm } from "@/lib/early-form";
import { ga4Event } from "@/lib/ga4";

const RECAPTCHA_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

declare global {
  interface Window {
    grecaptcha?: { ready: (cb: () => void) => void; execute: (key: string, o: { action: string }) => Promise<string> };
    dataLayer?: unknown[];
  }
}

/** reCAPTCHA v3 loads only once someone starts filling a form, so it never slows the page down. */
let recaptchaLoading: Promise<void> | null = null;
function loadRecaptcha() {
  if (!RECAPTCHA_KEY || typeof window === "undefined") return Promise.resolve();
  recaptchaLoading ??= new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_KEY)}`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
  return recaptchaLoading;
}
async function recaptchaToken() {
  if (!RECAPTCHA_KEY) return "";
  await loadRecaptcha();
  const g = window.grecaptcha;
  if (!g) return "";
  return new Promise<string>((resolve) => g.ready(() => g.execute(RECAPTCHA_KEY, { action: "submit" }).then(resolve, () => resolve(""))));
}

const never = () => () => {};

// The form's answer comes onto the screen wherever the visitor has scrolled to. Fixed functions: written inside the
// tag, they would run again each time the form is drawn.
const showNote = (el: HTMLElement | null) => el?.scrollIntoView({ block: "center" });
/** The thank-you replaces the form, and the pressed button with it: it takes the focus, so screen readers read it. */
const showThanks = (el: HTMLElement | null) => {
  el?.focus({ preventScroll: true });
  showNote(el);
};

/**
 * The live site's contact form, field for field: same labels, same choices, same button and the
 * same thank-you line in place of the form. Spam guard: hidden honeypot field, a minimum fill
 * time and reCAPTCHA (when its keys are set).
 */
export function LeadForm({ form, phone, className = "" }: { form: FormDef; phone: string; className?: string }) {
  const id = useId();
  const ref = useRef<HTMLFormElement>(null);
  // When the visitor could start filling: a form in the page's HTML from the moment the page opened (0), however late
  // the scripts came; one that opens later (the pop-up, the next page) from then on
  const inHtml = useSyncExternalStore(never, () => false, () => true);
  const started = useRef(inHtml ? 0 : -1);
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
  const [error, setError] = useState("");
  const [presses, setPresses] = useState(0);
  useEffect(() => {
    if (started.current < 0) started.current = performance.now();
    if (ref.current) takeOverForm(ref.current);
  }, []);
  const failed = `Something went wrong. Please call us at ${phone}.`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPresses((n) => n + 1);
    const data = new FormData(e.currentTarget);
    const fields: Record<string, string> = {};
    for (const f of form.fields) {
      const v = f.type === "checks" ? data.getAll(f.id).map(String).join(", ") : f.type === "acceptance" ? (data.get(f.id) ? "on" : "") : String(data.get(f.id) ?? "").trim();
      if (v) fields[f.id] = v;
      else if (f.required) { setStatus("error"); setError(`Please fill in: ${f.label}`); return; }
    }
    setStatus("sending");
    setError("");
    let answer: { ok?: boolean; redirect?: string; message?: string } = {};
    try {
      const token = await recaptchaToken();
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formKey: form.formKey, fields, page: window.location.href, website: data.get("website") || "", elapsed: Math.round(performance.now() - started.current), token, attribution: readAttribution() }),
      });
      answer = await res.json();
    } catch {
      // No connection, or an answer that isn't the site's own: the visitor is asked to call, in our words and not the browser's
    }
    if (!answer.ok) {
      setStatus("error");
      setError(answer.message || failed);
      return;
    }
    window.dataLayer?.push({ event: "form_submit_success", form_name: form.name, form_key: form.formKey });
    ga4Event("generate_lead", { form_name: form.name, page_path: window.location.pathname });
    if (answer.redirect || form.redirect) window.location.assign(answer.redirect || form.redirect);
    else setStatus("sent");
  }

  // As on the live site: the thank-you line takes the form's place
  if (status === "sent") return <p ref={showThanks} tabIndex={-1} role="status" className={`h3 py-6 text-ink outline-none ${className}`}>{form.success || "Thank you!"}</p>;

  const input = "mt-2 h-12 w-full rounded-xl border border-rule bg-white px-4 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-soft focus:border-ink focus:ring-1 focus:ring-ink";
  const labelCls = "block text-[13.5px] font-semibold text-ink";
  const star = <span aria-hidden="true" className="text-soft"> *</span>;

  return (
    // data-ttr-skip: the TTR OS copy is sent by the server with the lead, so the tracker skips this form
    // method="post": should the browser ever send the form itself, nothing goes into the page's address
    // data-late: a press before the scripts have loaded is held (lib/early-form.ts), and this is said if they take long
    <form ref={ref} method="post" data-late={`Your request has not been sent yet. We are still trying. To reach us now, please call ${phone}.`} data-ttr-skip="" onSubmit={onSubmit} onFocus={() => void loadRecaptcha()} className={`relative grid gap-4 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-5 ${className}`}>
      {/* Honeypot: people never see or fill this */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {form.fields.map((f) => {
        const fid = `${id}-${f.id}`;
        const label = f.label || f.placeholder || f.id;
        if (f.type === "acceptance")
          return (
            <label key={f.id} htmlFor={fid} className="flex gap-3 text-[12.5px] leading-relaxed sm:col-span-2">
              <input id={fid} name={f.id} type="checkbox" required={f.required} className="mt-1 h-4 w-4 shrink-0 accent-accent" />
              <span>{f.text || label}</span>
            </label>
          );
        if (f.type === "checks")
          return (
            <fieldset key={f.id} className="sm:col-span-2">
              <legend className={labelCls}>{label}{f.required ? star : null}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {(f.options || []).map((o, i) => (
                  <label key={o} htmlFor={`${fid}-${i}`} className="cursor-pointer">
                    <input id={`${fid}-${i}`} name={f.id} type="checkbox" value={o} className="peer sr-only" />
                    <span className="inline-flex h-11 items-center rounded-full border border-rule bg-white px-4 text-[15px] font-medium text-ink transition-colors hover:border-ink peer-checked:border-accent peer-checked:bg-accent peer-checked:text-night peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2">{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        if (f.type === "select")
          return (
            <div key={f.id}>
              <label htmlFor={fid} className={labelCls}>{label}{f.required ? star : null}</label>
              <select id={fid} name={f.id} required={f.required} defaultValue="" className={input}>
                <option value="" disabled>{f.placeholder || "Select"}</option>
                {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          );
        if (f.type === "textarea")
          return (
            <div key={f.id} className="sm:col-span-2">
              <label htmlFor={fid} className={labelCls}>{label}{f.required ? star : null}</label>
              <textarea id={fid} name={f.id} required={f.required} placeholder={f.placeholder} rows={4} className={`${input} h-auto py-3`} />
            </div>
          );
        const type = f.type === "tel" || f.type === "email" || f.type === "date" ? f.type : "text";
        const auto = type === "tel" ? "tel" : type === "email" ? "email" : /first name/i.test(label) ? "given-name" : /last name/i.test(label) ? "family-name" : /name/i.test(label) ? "name" : undefined;
        return (
          <div key={f.id} className={type === "date" ? "sm:col-span-2" : ""}>
            <label htmlFor={fid} className={labelCls}>{label}{f.required ? star : null}</label>
            <input id={fid} name={f.id} type={type} required={f.required} placeholder={f.placeholder} autoComplete={auto} inputMode={type === "tel" ? "tel" : undefined} className={input} />
          </div>
        );
      })}
      <div className="pt-1 sm:col-span-2">
        <button type="submit" disabled={status === "sending"} className="btn w-full disabled:opacity-60">
          {status === "sending" ? "Sending…" : form.button || "Submit"}
        </button>
        {/* Written by the early press script, before React is there */}
        <p data-early-note="" role="status" className="text-sm text-ink [&:not(:empty)]:mt-3" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
        <noscript>
          <style>{"form [type=submit]{display:none}"}</style>
          <p className="text-sm text-ink">This form needs JavaScript, which is off in your browser. Please call us at <span className="whitespace-nowrap">{phone}</span>.</p>
        </noscript>
        {/* A new line for each press, so the same answer twice is shown and read out twice */}
        <p role="status" aria-live="polite" className={`${status === "error" ? "mt-3" : ""} text-sm text-red-700`}>{status === "error" ? <span key={presses} ref={showNote}>{error}</span> : ""}</p>
      </div>
    </form>
  );
}
