"use client";

import { useEffect, useRef, useState } from "react";
import type { ReviewsData } from "@/lib/reviews/places";

const Star = ({ on }: { on: boolean }) => <svg viewBox="0 0 20 20" className={`h-4 w-4 ${on ? "" : "opacity-25"}`} fill="currentColor"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" /></svg>;
const Stars = ({ n }: { n: number }) => <span role="img" aria-label={`${n} out of 5 stars`} className="flex gap-0.5 text-accent">{[1, 2, 3, 4, 5].map((k) => <Star key={k} on={k <= n} />)}</span>;

/** A review's words. Long ones show their first lines with a "More" button that opens the rest; nothing is cut from the page. */
function Words({ text, className, more }: { text: string; className: string; more: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 330;
  return (
    <>
      <p className={`mt-4 whitespace-pre-line break-words text-[15px] leading-[1.7] ${className} ${long && !open ? "line-clamp-5" : ""}`}>{text}</p>
      {long && <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`mt-2 text-[12px] font-bold uppercase tracking-[0.12em] underline underline-offset-4 ${more}`}>{open ? "Less" : "More"}</button>}
    </>
  );
}

/**
 * The company's Google reviews, asked for from /api/reviews when the visitor scrolls near this block, so the
 * page itself stays fast and Google is only called for people who actually reach the reviews. Names, stars,
 * dates and words are shown exactly as Google returns them (React escapes the text). Each review links to
 * itself on Google Maps and names its author, and the block is marked "Google Maps", as Google requires.
 */
export function GoogleReviews({ tone, profileUrl, reviewUrl, cols = 3, row }: { tone: "light" | "dark"; profileUrl: string; reviewUrl: string; cols?: 2 | 3; /** One line of cards that slides from right to left instead of a grid. */ row?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const hold = useRef(false);
  const [data, setData] = useState<ReviewsData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fetch("/api/reviews", { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setFailed(true));
    }, { rootMargin: "500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const by = card.offsetWidth + 16;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    el.scrollTo({ left: dir > 0 && end ? 0 : Math.max(0, el.scrollLeft + dir * by), behavior: "smooth" });
  };
  // The line moves on by one card every few seconds; it waits while someone is reading, touching or tabbing through it
  useEffect(() => {
    if (!row || !data?.reviews.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!hold.current && !document.hidden) step(1); }, 4500);
    return () => clearInterval(t);
  }, [row, data]);

  const dark = tone === "dark";
  const card = dark ? "border border-white/12 bg-coal" : "bg-white ring-1 ring-rule";
  const strong = dark ? "text-white" : "text-ink";
  const body = dark ? "text-white/85" : "text-body";
  const quiet = dark ? "text-white/60" : "text-soft";
  const all = data?.mapsUrl || profileUrl;
  const live = data?.source === "google";
  const waiting = !data && !failed;
  return (
    <div ref={box}>
      {typeof data?.rating === "number" && (
        <a href={all} target="_blank" rel="noopener noreferrer" className={`mt-7 inline-flex items-center gap-4 rounded-[10px] px-5 py-4 ${card}`}>
          <span className={`font-serif text-[2.4rem] font-semibold leading-none ${strong}`}>{data.rating.toFixed(1)}</span>
          <span>
            <Stars n={Math.round(data.rating)} />
            <span className={`mt-1.5 block text-[12.5px] font-semibold ${body}`}>{typeof data.count === "number" ? `${data.count} reviews on ` : ""}<span translate="no" className="whitespace-nowrap">{live ? "Google Maps" : "Google"}</span></span>
          </span>
        </a>
      )}
      {waiting && <ul aria-hidden="true" className={`mt-7 grid gap-3 lg:gap-4 ${cols === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>{[0, 1, 2].slice(0, cols).map((k) => <li key={k} className={`h-44 animate-pulse rounded-[12px] ${card}`} />)}</ul>}
      {!!data?.reviews.length && (
        <ul ref={strip} onPointerEnter={() => { hold.current = true; }} onPointerLeave={() => { hold.current = false; }} onTouchStart={() => { hold.current = true; }} onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }}
          className={row ? "-mx-5 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden" : `mt-7 grid gap-3 lg:gap-4 ${cols === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
          {data.reviews.map((r, i) => (
            <li key={i} className={`flex flex-col justify-between gap-6 rounded-[12px] p-5 lg:p-7 ${card} ${row ? "w-[86%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-2rem)/3)]" : ""}`}>
              <div>
                <Stars n={r.stars} />
                {r.text && <Words text={r.text} className={body} more={strong} />}
              </div>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- the reviewer's own Google picture, shown as Google serves it */}
                {r.photoUrl && <img src={r.photoUrl} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-full" />}
                <p className="min-w-0 text-[13px] leading-snug">
                  {r.profileUrl ? <a href={r.profileUrl} target="_blank" rel="noopener noreferrer nofollow" className={`block truncate font-bold ${strong}`}>{r.name}</a> : <span className={`block truncate font-bold ${strong}`}>{r.name}</span>}
                  <span className={quiet}>
                    {r.date}
                    {r.url && <>{r.date ? " · " : ""}<a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">View on <span translate="no" className="whitespace-nowrap">Google Maps</span></a></>}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {row && !!data?.reviews.length && (
          <span className="mr-1 flex gap-2">
            {([-1, 1] as const).map((d) => (
              <button key={d} type="button" onClick={() => step(d)} aria-label={d < 0 ? "Previous reviews" : "Next reviews"} className={`grid h-10 w-10 place-items-center rounded-[6px] border transition-colors hover:border-accent hover:text-accent ${dark ? "border-white/20 text-white" : "border-rule text-ink"}`}>
                <svg viewBox="0 0 16 16" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </button>
            ))}
          </span>
        )}
        <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm">Leave a review</a>
        <a href={all} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${dark ? "btn-ghost" : "btn-dark"}`}>See all reviews on Google</a>
      </div>
      {live && !!data?.reviews.length && <p className={`mt-4 text-[12px] ${quiet}`}>Reviews from <span translate="no" className="whitespace-nowrap">Google Maps</span>, shown in Google&rsquo;s order of relevance.</p>}
    </div>
  );
}
