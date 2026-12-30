import Link from "next/link";
import type { Atom, BoxAtom, FaqAtom, FormDef, HeadingAtom, ImageAtom, Img as ImgT, ListAtom, Section, SiteSettings } from "@/lib/types";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "./Accent";
import { Checklist, StepList } from "./ScrollList";

/**
 * The page layout engine: each section of a page is laid out by what it holds, not by a
 * template per page. The section with the form closes the page on a dark photo; questions become
 * an accordion of cards; numbered steps become photo flash cards that pile up on scroll; a "Why
 * choose" list is a checklist that ticks itself; other lists are read one row at a time beside a
 * pinned card, or (every second list) as numbered cards; a section with a picture is a
 * split; anything else is a large statement.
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

const Dash = () => <span className="mb-5 block h-1 w-12 rounded-full bg-accent" aria-hidden="true" />;

/** Running text as one large statement. */
function Story({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const texts = s.atoms.filter(is("rt"));
  if (!h)
    return (
      <section className="section bg-paper">
        <div className="wrap">
          <Dash />
          <div className="grid max-w-[1040px] gap-6">
            {texts.map((t, i) => <div key={t._key} className="statement" data-reveal="" style={delay(i * 80)}><RichText value={t.body} plain /></div>)}
          </div>
        </div>
      </section>
    );
  return (
    <section className="section bg-paper">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6"><Heading atom={h} /></div>
        <Texts atoms={s.atoms} settings={ctx.settings} className="lede lg:col-span-6 lg:pt-2" />
      </div>
    </section>
  );
}

/** A picture in a tall dark frame beside the heading and its words. */
function Split({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const img = s.atoms.find(is("img")) as ImageAtom;
  return (
    <section className="section bg-paper">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="relative mx-auto w-full max-w-[400px] lg:col-span-5">
          <span aria-hidden="true" className="absolute -inset-6 -z-0 rounded-[60px] blur-3xl" style={{ background: "color-mix(in srgb, var(--color-accent) 30%, transparent)" }} />
          <div className="relative aspect-[9/14] overflow-hidden rounded-[38px] bg-white shadow-[0_50px_90px_-40px_rgb(12_16_19/0.6)] ring-[10px] ring-night" data-unveil="">
            <Img image={img.image} fill sizes="(min-width: 1024px) 400px, 60vw" className="object-cover" />
          </div>
        </div>
        <div className="lg:col-span-7">
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={ctx.settings} className="lede mt-7 max-w-[40rem]" />
        </div>
      </div>
    </section>
  );
}

/** A list: read row by row beside a pinned card, or (every second list) as numbered cards. */
function Points({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const items = list?.items || [];
  if (ctx.index % 2 === 0)
    return (
      <section className="bg-paper">
        <StepList
          rows={items.map((it) => ({ key: it._key, body: <RichText value={it.body} plain /> }))}
          head={<>{h && <Heading atom={h} />}<Texts atoms={[...before, ...after]} settings={ctx.settings} className="lede mx-auto mt-6 max-w-[40rem]" /></>}
        />
      </section>
    );
  return (
    <section className="section bg-tint">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">{h && <Heading atom={h} />}</div>
          <Texts atoms={before} settings={ctx.settings} className="lede lg:col-span-6 lg:pt-2" />
        </div>
        <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {items.map((it, i) => (
            <li key={it._key} className="group relative overflow-hidden rounded-[22px] bg-white p-7 shadow-[0_18px_40px_-30px_rgb(12_16_19/0.4)] ring-1 ring-rule transition-[transform,background-color] duration-500 hover:-translate-y-1.5 md:p-9" data-reveal="" style={delay((i % 3) * 80)}>
              <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: "color-mix(in srgb, var(--color-accent) 45%, transparent)" }} />
              <span className="font-serif text-[2.4rem] font-semibold leading-none tracking-[-0.04em] text-ink [-webkit-text-stroke:0]">{two(i + 1)}<span className="text-accent">.</span></span>
              <div className="h3 mt-8"><RichText value={it.body} plain /></div>
            </li>
          ))}
        </ol>
        <Texts atoms={after} settings={ctx.settings} className="mt-10 max-w-[44rem]" />
      </div>
    </section>
  );
}

/** "Why choose" list: a checklist that ticks itself, with a ring that counts the reasons. */
function Why({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      <span aria-hidden="true" className="absolute -left-40 top-0 -z-10 h-[520px] w-[520px] rounded-full opacity-25 blur-[120px]" style={{ background: "var(--color-accent)" }} />
      <Checklist
        rows={(list?.items || []).map((it) => ({ key: it._key, body: <RichText value={it.body} plain /> }))}
        head={<>{h && <Heading atom={h} />}<Texts atoms={before} settings={ctx.settings} className="lede mt-6" /></>}
        foot={<Texts atoms={after} settings={ctx.settings} className="lede mt-8 px-5 sm:px-6" />}
      />
    </section>
  );
}

/** Process steps as photo flash cards that pile up on scroll. */
function Process({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const rest = s.atoms.filter((a) => a._type !== "box");
  const focus = ["20% 30%", "70% 40%", "40% 75%", "85% 80%", "50% 50%"];
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">{h && <Heading atom={h} />}</div>
          <Texts atoms={rest} settings={ctx.settings} className="lede lg:col-span-6 lg:pt-2" />
        </div>
        <ol className="stack mt-12" style={{ "--n": boxes.length } as React.CSSProperties}>
          {boxes.map((b, i) => (
            <li key={b._key} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
              <FlashCard number={two(i + 1)} total={two(boxes.length)} title={b.title || ""} body={b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null} photo={b.image || ctx.photo} focus={focus[i % focus.length]} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** One flash card: a photo with the title on it, its words in a frosted panel and the card's number. */
export function FlashCard({ number, total, title, body, photo, focus, href }: { number: string; total: string; title: string; body?: React.ReactNode; photo?: ImgT | null; focus?: string; href?: string; dark?: boolean }) {
  return (
    <article className="stack-card group relative isolate flex flex-col justify-between overflow-hidden rounded-[26px] bg-coal text-white shadow-[0_-20px_50px_-30px_rgb(0_0_0/0.7),0_30px_60px_-34px_rgb(0_0_0/0.75)] ring-1 ring-white/10">
      {photo && <Img image={photo} fill loading="eager" fetchPriority="low" sizes="(min-width: 1280px) 1200px, (max-width: 767px) 60vw, 100vw" className="-z-20 object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]" style={focus ? { objectPosition: focus } : undefined} />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-night/95 via-night/55 to-night/20 lg:bg-gradient-to-r lg:from-night/92 lg:via-night/55 lg:to-night/10" />
      <div className="grid gap-4 p-5 sm:gap-5 sm:p-8 lg:grid-cols-12 lg:items-start lg:gap-10 lg:p-12">
        <div className="lg:col-span-6">
          <span className="block h-1 w-10 rounded-full bg-accent" aria-hidden="true" />
          <h3 className="mt-3 font-serif text-[clamp(1.5rem,1.15rem+1.6vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">{href ? <Link href={href} className="after:absolute after:inset-0">{title}</Link> : title}</h3>
        </div>
        {!body && href && <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onaccent transition-transform duration-300 group-hover:translate-x-1.5 lg:col-span-1 lg:col-start-12 lg:justify-self-end"><Icon name="arrow" className="h-4 w-4" /></span>}
        {body && (
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="rounded-[18px] bg-night/60 p-4 ring-1 ring-white/15 backdrop-blur-md sm:p-6">
              {body && <div className="line-clamp-4 text-[14.5px] leading-[1.65] text-white/90 [&_strong]:text-white">{body}</div>}
              {href && <span aria-hidden="true" className={`grid h-10 w-10 place-items-center rounded-full bg-accent text-onaccent transition-transform duration-300 group-hover:translate-x-1.5 ${body ? "mt-4" : ""}`}><Icon name="arrow" className="h-4 w-4" /></span>}
            </div>
          </div>
        )}
      </div>
      <p className="p-5 font-serif text-[13px] font-semibold tracking-[0.14em] text-white/80 sm:p-8 lg:p-12" aria-hidden="true"><span className="text-sand">{number}</span> / {total}</p>
    </article>
  );
}

function Faq({ s }: { s: Section }) {
  const h = heading(s);
  const faq = s.atoms.find(is("faq")) as FaqAtom;
  return (
    <section className="section bg-paper">
      <div className="wrap max-w-[860px]">
        {h && <div className="mb-10 text-center"><Heading atom={h} /></div>}
        <div className="grid gap-3">
          {faq.items.map((it, i) => (
            <details key={it._key} className="group rounded-[18px] bg-white px-6 shadow-[0_18px_40px_-30px_rgb(12_16_19/0.4)] ring-1 ring-rule md:px-8" open={i === 0} data-reveal="" style={delay(Math.min(i, 6) * 40)}>
              <summary className="flex items-center justify-between gap-6 py-5 md:py-6">
                <h2 className="font-serif text-[1.05rem] font-semibold leading-snug tracking-[-0.01em] text-ink md:text-[1.2rem]">{it.question}</h2>
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint text-ink transition-all duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-onaccent"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h10M6 1v10" /></svg></span>
              </summary>
              <div className="pb-7 pr-6 text-[15.5px] leading-[1.8] md:pr-12"><RichText value={it.answer} /></div>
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
      <div className={`wrap grid items-stretch gap-4 lg:gap-5 ${img ? "lg:grid-cols-2" : ""}`}>
        <ul className={`grid gap-4 lg:gap-5 ${img ? "" : "lg:grid-cols-2"}`}>
          {boxes.map((b, i) => (
            <li key={b._key} data-reveal="" style={delay(i * 70)}>
              <a href={b.href} className={`group flex h-full min-h-[200px] flex-col justify-between rounded-[26px] p-8 transition-transform duration-500 ease-out hover:-translate-y-1.5 md:p-11 ${i % 2 ? "bg-white ring-1 ring-rule" : "on-dark bg-night"}`}>
                <span className="flex items-center justify-between">
                  <span className="eyebrow">{b.title}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onaccent transition-transform duration-300 group-hover:rotate-[-12deg]"><Icon name={/^mailto:/.test(b.href || "") ? "mail" : "phone"} className="h-5 w-5" /></span>
                </span>
                <span className={`mt-8 block break-all font-serif text-[1.5rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[2.2rem] ${i % 2 ? "text-ink" : "text-white"}`}>{b.text}</span>
              </a>
            </li>
          ))}
        </ul>
        {img && (
          <div className="relative min-h-[320px] overflow-hidden rounded-[26px] bg-white ring-1 ring-rule" data-unveil="">
            <Img image={img.image} fill sizes="(min-width: 1024px) 620px, 100vw" className="object-contain p-8" />
          </div>
        )}
      </div>
    </section>
  );
}

/** The closing band: the heading, the phone number and the form on the page's own photo, darkened. */
function Cta({ s, ctx, form }: { s: Section; ctx: Ctx; form?: FormDef }) {
  const h = heading(s);
  const { settings } = ctx;
  return (
    <section id="form" className="on-dark relative isolate overflow-hidden bg-night">
      {ctx.photo && <Img image={{ ...ctx.photo, alt: "" }} fill sizes="(max-width: 767px) 34vw, 60vw" className="-z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/90" />
      <div className="wrap section grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div>
          <Dash />
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[32rem]" />
          <a href={telHref(settings.phoneE164)} className="group mt-9 inline-flex items-center gap-4" data-reveal="">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-onaccent transition-transform duration-300 group-hover:rotate-[-12deg]"><Icon name="phone" className="h-5 w-5" /></span>
            <span className="font-serif text-[1.9rem] font-semibold tracking-[-0.03em] text-white md:text-[2.4rem]">{settings.phone}</span>
          </a>
        </div>
        {form && (
          <div className="rounded-[26px] bg-white p-6 text-body shadow-[0_50px_100px_-50px_rgb(0_0_0/0.9)] sm:p-10" data-reveal="">
            <LeadForm form={form} phone={settings.phone} />
          </div>
        )}
      </div>
    </section>
  );
}

/** One section of the page, laid out by what it holds. */
export { Heading, Texts, Dash, is, heading, split, two, delay };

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
