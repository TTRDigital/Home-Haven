import Link from "next/link";
import type { Atom, BoxAtom, FaqAtom, FormDef, HeadingAtom, ImageAtom, Img as ImgT, ListAtom, Section, SiteSettings } from "@/lib/types";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "./Accent";

/**
 * The page layout engine: each section of a page is laid out by what it holds, not by a
 * template per page. The section with the form closes the page; questions become an accordion;
 * numbered steps become flash cards that pile up on scroll; a "Why choose" list sits on a photo;
 * other lists become numbered points (light and dark bands in turn); a section with a picture
 * is a split; anything else is a large statement.
 */
export type Layout = "cta" | "faq" | "process" | "contact" | "split" | "why" | "points" | "story";

const is = <T extends Atom["_type"]>(t: T) => (a: Atom): a is Extract<Atom, { _type: T }> => a._type === t;
const heading = (s: Section) => s.atoms.find(is("hdg"));

export function layoutOf(s: Section): Layout {
  const a = s.atoms;
  if (a.some(is("form"))) return "cta";
  if (a.some(is("faq"))) return "faq";
  const boxes = a.filter(is("box"));
  if (boxes.length && boxes.every((b) => b.href)) return "contact";
  if (boxes.length >= 2) return "process";
  if (a.some(is("img"))) return "split";
  if (a.some(is("list"))) return /^why\b/i.test(heading(s)?.text || "") ? "why" : "points";
  return "story";
}

export type Ctx = { settings: SiteSettings; photo: ImgT | null; index: number };
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
const two = (n: number) => String(n).padStart(2, "0");

function Heading({ atom, className = "h2" }: { atom: HeadingAtom; className?: string }) {
  const Tag = (atom.level === 1 ? "h1" : atom.level === 2 ? "h2" : "h3") as "h1" | "h2" | "h3";
  return <Tag className={className} data-reveal=""><Accent text={atom.text} /></Tag>;
}

/** Paragraphs and buttons of a section in order, without its heading. */
function Texts({ atoms, settings, className = "" }: { atoms: Atom[]; settings: SiteSettings; className?: string }) {
  const parts = atoms.filter((a) => a._type === "rt" || a._type === "btn");
  if (!parts.length) return null;
  return (
    <div className={`grid gap-5 ${className}`} data-reveal="" style={delay(80)}>
      {parts.map((a) =>
        a._type === "rt" ? <RichText key={a._key} value={a.body} /> : a._type === "btn" ? <div key={a._key} className="pt-3"><Button atom={a} settings={settings} /></div> : null,
      )}
    </div>
  );
}

function Button({ atom, settings }: { atom: Extract<Atom, { _type: "btn" }>; settings: SiteSettings }) {
  if (atom.formKey) return <QuoteButton formKey={atom.formKey || settings.headerCta.formKey} className="btn">{atom.label}</QuoteButton>;
  return <Link href={atom.href || "/"} className="btn group">{atom.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>;
}

const split = (s: Section) => {
  const i = s.atoms.findIndex(is("list"));
  return i < 0 ? { before: s.atoms, list: undefined, after: [] as Atom[] } : { before: s.atoms.slice(0, i), list: s.atoms[i] as ListAtom, after: s.atoms.slice(i + 1) };
};

/* ---- Layouts ---- */

/** Running text as one large statement. */
function Story({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const texts = s.atoms.filter(is("rt"));
  if (!h)
    return (
      <section className="section bg-paper">
        <div className="wrap">
          <span className="block h-px w-16 bg-ink" aria-hidden="true" />
          <div className="mt-8 grid max-w-[1080px] gap-6">
            {texts.map((t, i) => <div key={t._key} className="statement" data-reveal="" style={delay(i * 80)}><RichText value={t.body} plain /></div>)}
          </div>
        </div>
      </section>
    );
  return (
    <section className="section bg-tint">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <Heading atom={h} />
        <Texts atoms={s.atoms} settings={ctx.settings} className="lede max-w-[44rem] lg:pt-3" />
      </div>
    </section>
  );
}

function Split({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const img = s.atoms.find(is("img")) as ImageAtom;
  const [lead, ...more] = s.atoms.filter((a) => a._type === "rt" || a._type === "btn");
  return (
    <section className="section bg-paper">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-24">
        <div>
          {h && <Heading atom={h} />}
          {lead?._type === "rt" && <div className="statement mt-8 !text-[clamp(1.35rem,2vw,1.8rem)]" data-reveal="" style={delay(80)}><RichText value={lead.body} plain /></div>}
          <Texts atoms={lead?._type === "rt" ? more : [lead, ...more].filter(Boolean)} settings={ctx.settings} className="mt-6 max-w-[34rem]" />
        </div>
        <div className="relative mx-auto w-full max-w-[540px]">
          <span aria-hidden="true" className="absolute -bottom-5 -left-5 right-10 top-10 rounded-[36px] bg-tint md:-bottom-8 md:-left-8" />
          <div className="frame relative aspect-[4/5] md:!rounded-[36px]" data-unveil="">
            <Img image={img.image} fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A list as numbered points: a light band with cards, or (every second list) a dark band with a ruled row. */
function Points({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const items = list?.items || [];
  if (ctx.index % 2 === 1)
    return (
      <section className="section on-dark bg-night">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20">
            {h && <Heading atom={h} />}
            <Texts atoms={before} settings={ctx.settings} className="lede" />
          </div>
          <ol className="mt-14 grid border-t border-white/15 sm:grid-cols-2 lg:mt-20" style={{ gridTemplateColumns: undefined }}>
            {items.map((it, i) => (
              <li key={it._key} className={`group flex items-baseline gap-6 border-b border-white/15 py-7 transition-colors duration-300 hover:bg-white/[0.04] sm:px-6 lg:py-9 ${items.length % 2 && i === items.length - 1 ? "sm:col-span-2" : ""}`} data-reveal="" style={delay(i * 60)}>
                <span className="font-serif text-[1.1rem] italic text-sand">{two(i + 1)}</span>
                <div className="font-serif text-[1.45rem] leading-snug text-white md:text-[1.9rem]"><RichText value={it.body} plain /></div>
              </li>
            ))}
          </ol>
          <Texts atoms={after} settings={ctx.settings} className="mt-10 max-w-[44rem]" />
        </div>
      </section>
    );
  return (
    <section className="section bg-tint">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[132px]">
          {h && <Heading atom={h} />}
          <Texts atoms={before} settings={ctx.settings} className="lede mt-7" />
          <Texts atoms={after} settings={ctx.settings} className="mt-5 hidden lg:grid" />
        </div>
        <div>
          <ol className="grid gap-3 sm:grid-cols-2 md:gap-[18px]">
            {items.map((it, i) => (
              <li key={it._key} className={`group flex min-h-[190px] flex-col justify-between rounded-[24px] bg-white p-7 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-40px_rgb(31_33_35/0.5)] md:min-h-[230px] md:p-9 ${items.length % 2 && i === items.length - 1 ? "sm:col-span-2 !min-h-0 gap-8" : ""}`} data-reveal="" style={delay((i % 2) * 90)}>
                <span className="grid h-11 w-11 place-items-center rounded-full border border-rule text-[13px] font-semibold tracking-[0.08em] text-ink transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">{two(i + 1)}</span>
                <div className="font-serif text-[1.4rem] leading-[1.2] text-ink md:text-[1.65rem]"><RichText value={it.body} plain /></div>
              </li>
            ))}
          </ol>
          <Texts atoms={after} settings={ctx.settings} className="mt-8 lg:hidden" />
        </div>
      </div>
    </section>
  );
}

/** "Why choose" list: the words on the page's own photo, each reason in a frosted tile. */
function Why({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const items = list?.items || [];
  return (
    <section className="bg-paper p-2 md:p-3">
      <div className="on-dark relative isolate overflow-hidden rounded-[28px] bg-night md:rounded-[36px]">
        {ctx.photo && <Img image={{ ...ctx.photo, alt: "" }} fill sizes="100vw" className="-z-20 object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/80" />
        <div className="wrap py-20 lg:py-32">
          <div className="max-w-[900px]">
            {h && <Heading atom={h} />}
            <Texts atoms={before} settings={ctx.settings} className="lede mt-6" />
          </div>
          <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-[18px]">
            {items.map((it, i) => (
              <li key={it._key} className="flex items-start gap-4 rounded-[22px] border border-white/15 bg-white/[0.08] p-6 backdrop-blur-md transition-colors duration-300 hover:bg-white/[0.16] md:p-7" data-reveal="" style={delay((i % 3) * 80)}>
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-ink"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} /></span>
                <div className="text-[17px] font-medium leading-snug text-white"><RichText value={it.body} plain /></div>
              </li>
            ))}
          </ul>
          <Texts atoms={after} settings={ctx.settings} className="lede mt-10 max-w-[46rem]" />
        </div>
      </div>
    </section>
  );
}

/** Process steps as flash cards that pile up on scroll: words on one half, the page's photo on the other. */
function Process({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const rest = s.atoms.filter((a) => a._type !== "box");
  const focus = ["20% 30%", "70% 40%", "40% 75%", "85% 80%", "50% 50%"];
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20">
          {h && <Heading atom={h} />}
          <Texts atoms={rest} settings={ctx.settings} className="lede" />
        </div>
        <ol className="stack mt-12 lg:mt-16" style={{ "--n": boxes.length } as React.CSSProperties}>
          {boxes.map((b, i) => (
            <li key={b._key} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
              <FlashCard number={two(i + 1)} total={two(boxes.length)} title={b.title || ""} body={b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null} photo={b.image || ctx.photo} focus={focus[i % focus.length]} dark={i % 2 === 1} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** One flash card: number, title and words on one half, a photo on the other. */
export function FlashCard({ number, total, title, body, photo, focus, href, dark = false }: { number: string; total: string; title: string; body?: React.ReactNode; photo?: ImgT | null; focus?: string; href?: string; dark?: boolean }) {
  return (
    <article className={`stack-card group relative grid overflow-hidden rounded-[28px] shadow-[0_-18px_50px_-34px_rgb(31_33_35/0.5),0_30px_60px_-40px_rgb(31_33_35/0.55)] md:rounded-[36px] ${photo ? "grid-rows-[38%_1fr] lg:grid-cols-2 lg:grid-rows-1" : ""} ${dark ? "on-dark bg-night" : "bg-tint ring-1 ring-rule"}`}>
      <div className="flex min-h-0 flex-col justify-between gap-3 p-6 sm:p-9 lg:p-14">
        <p className={`flex items-baseline gap-2 font-serif ${dark ? "text-sand" : "text-ink"}`}><span className="text-[1.7rem] leading-none sm:text-[2.6rem] lg:text-[4rem]">{number}</span><span className={`text-[1rem] ${dark ? "text-white/50" : "text-soft"}`}>/ {total}</span></p>
        <div>
          <h3 className="h3 !text-[clamp(1.6rem,2.8vw,2.6rem)]">{href ? <Link href={href} className="after:absolute after:inset-0">{title}</Link> : title}</h3>
          {body && <div className="mt-2 line-clamp-3 max-w-[30rem] text-[15.5px] leading-[1.55] sm:line-clamp-4 lg:mt-4 lg:text-[17px] lg:leading-[1.65]">{body}</div>}
          {href && <span aria-hidden="true" className={`mt-4 grid h-11 w-11 lg:mt-6 lg:h-12 lg:w-12 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-1.5 ${dark ? "bg-white text-ink" : "bg-accent text-white"}`}><Icon name="arrow" className="h-4 w-4" /></span>}
        </div>
      </div>
      {photo && (
        <div className="relative order-first min-h-0 overflow-hidden lg:order-none lg:m-3 lg:rounded-[26px]">
          <Img image={photo} fill loading="eager" fetchPriority="low" sizes="(min-width: 1024px) 620px, 100vw" className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]" style={focus ? { objectPosition: focus } : undefined} />
        </div>
      )}
    </article>
  );
}

function Faq({ s }: { s: Section }) {
  const h = heading(s);
  const faq = s.atoms.find(is("faq")) as FaqAtom;
  return (
    <section className="section bg-paper">
      <div className="wrap max-w-[980px]">
        {h && <Heading atom={h} className="h2 mb-10" />}
        <div className="border-t border-rule">
          {faq.items.map((it, i) => (
            <details key={it._key} className="group border-b border-rule" open={i === 0} data-reveal="" style={delay(Math.min(i, 6) * 40)}>
              <summary className="flex items-start gap-5 py-7 md:gap-8 md:py-9">
                <span className="mt-1.5 w-7 shrink-0 font-serif text-[1.05rem] italic text-soft">{two(i + 1)}</span>
                <h2 className="h3 flex-1 !text-[1.35rem] transition-colors group-hover:text-accent sm:!text-[1.8rem]">{it.question}</h2>
                <span aria-hidden="true" className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors duration-300 group-open:border-accent group-open:bg-accent group-open:text-white">
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h10" /><path d="M6 1v10" className="origin-center transition-transform duration-300 group-open:scale-y-0" /></svg>
                </span>
              </summary>
              <div className="lede max-w-[46rem] pb-9 pl-12 pr-4 md:pl-[60px]"><RichText value={it.answer} /></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ s }: { s: Section }) {
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const img = s.atoms.find(is("img"));
  return (
    <section className="section bg-paper">
      <div className="wrap grid items-stretch gap-4 lg:grid-cols-2 lg:gap-[18px]">
        <ul className="grid gap-4 lg:gap-[18px]">
          {boxes.map((b, i) => (
            <li key={b._key} data-reveal="" style={delay(i * 70)}>
              <a href={b.href} className={`group flex h-full min-h-[200px] flex-col justify-between rounded-[28px] p-8 transition-transform duration-500 ease-out hover:-translate-y-1.5 md:rounded-[36px] md:p-11 ${i % 2 ? "bg-tint" : "on-dark bg-night"}`}>
                <span className="flex items-center justify-between">
                  <span className="eyebrow">{b.title}</span>
                  <span className={`grid h-12 w-12 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-12deg] ${i % 2 ? "bg-accent text-white" : "bg-white text-ink"}`}><Icon name={/^mailto:/.test(b.href || "") ? "mail" : "phone"} className="h-5 w-5" /></span>
                </span>
                <span className={`mt-8 block break-all font-serif text-[1.7rem] leading-tight sm:text-[2.6rem] ${i % 2 ? "text-ink" : "text-white"}`}>{b.text}</span>
              </a>
            </li>
          ))}
        </ul>
        {img && (
          <div className="relative min-h-[320px] overflow-hidden rounded-[28px] border border-rule bg-white md:rounded-[36px]" data-unveil="">
            <Img image={img.image} fill sizes="(min-width: 1024px) 620px, 100vw" className="object-contain p-8" />
          </div>
        )}
      </div>
    </section>
  );
}

function Cta({ s, ctx, form }: { s: Section; ctx: Ctx; form?: FormDef }) {
  const h = heading(s);
  const { settings } = ctx;
  return (
    <section id="form" className="section bg-tint">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[132px]">
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={settings} className="lede mt-7 max-w-[32rem]" />
          <a href={telHref(settings.phoneE164)} className="group mt-10 inline-flex items-center gap-4" data-reveal="">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-white transition-transform duration-300 group-hover:rotate-[-12deg]"><Icon name="phone" className="h-5 w-5" /></span>
            <span className="font-serif text-[2rem] leading-none text-ink md:text-[2.5rem]">{settings.phone}</span>
          </a>
        </div>
        {form && (
          <div className="rounded-[28px] bg-white p-6 shadow-[0_40px_90px_-60px_rgb(31_33_35/0.55)] sm:p-10 md:rounded-[36px] lg:p-12" data-reveal="">
            <LeadForm form={form} phone={settings.phone} />
          </div>
        )}
      </div>
    </section>
  );
}

/** One section of the page, laid out by what it holds. */
export { Heading, Texts, is, heading, split, two, delay };

export function SectionView({ s, ctx }: { s: Section; ctx: Ctx }) {
  switch (layoutOf(s)) {
    case "cta": return <Cta s={s} ctx={ctx} form={ctx.settings.forms.find((f) => f.formKey === s.atoms.find(is("form"))?.formKey) || ctx.settings.forms[0]} />;
    case "faq": return <Faq s={s} />;
    case "process": return <Process s={s} ctx={ctx} />;
    case "contact": return <Contact s={s} />;
    case "split": return <Split s={s} ctx={ctx} />;
    case "why": return <Why s={s} ctx={ctx} />;
    case "points": return <Points s={s} ctx={ctx} />;
    default: return <Story s={s} ctx={ctx} />;
  }
}

export const sectionText = (s: Section) => s.atoms.map((a) => (a._type === "rt" ? plainText(a.body as never) : "")).join(" ");
