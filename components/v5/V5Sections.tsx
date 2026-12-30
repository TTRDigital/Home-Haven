import Link from "next/link";
import type { BoxAtom, FaqAtom, FormDef, ImageAtom, Section, SiteSettings } from "@/lib/types";
import { telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { Dash, Heading, Texts, delay, heading, is, layoutOf, split, two, type Ctx } from "@/components/page/Sections";

/**
 * The fifth version's own layout for every kind of section. Same rule as the main build (a section
 * is laid out by what it holds), but quieter: straight grids, thin rules, square-ish cards and no
 * scroll effects, so every section reads at a glance on a phone.
 */
const card = "rounded-[16px]";
const Plus = () => <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-rule text-ink transition-all duration-300 group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-onaccent"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h10M6 1v10" /></svg></span>;

/** Running text. Without a heading: one large statement beside a card with the two ways to reach the company. */
function Story({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { settings } = ctx;
  if (!h)
    return (
      <section className="bg-paper py-14 lg:py-24">
        <div className="wrap grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="grid gap-5 border-l-4 border-accent pl-5 lg:col-span-8 lg:pl-9">
            {s.atoms.filter(is("rt")).map((t, i) => <div key={t._key} className="statement" data-reveal="" style={delay(i * 80)}><RichText value={t.body} plain /></div>)}
          </div>
          <div className={`on-dark ${card} grid gap-3 bg-night p-6 lg:col-span-4 lg:p-8`} data-reveal="" style={delay(120)}>
            <a href={telHref(settings.phoneE164)} className="flex items-center gap-4 font-serif text-[1.5rem] font-semibold tracking-[-0.02em] text-white lg:text-[1.7rem]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="phone" className="h-4 w-4" /></span>{settings.phone}</a>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn mt-2 w-full">{settings.headerCta.label}</QuoteButton>
          </div>
        </div>
      </section>
    );
  return (
    <section className="section bg-paper">
      <div className="wrap grid gap-7 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5"><Dash /><Heading atom={h} /></div>
        <Texts atoms={s.atoms} settings={settings} className="lede lg:col-span-7 lg:pt-9" />
      </div>
    </section>
  );
}

/** A picture, whole and uncropped, in a white frame beside the heading and its words. */
function Split({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const img = s.atoms.find(is("img")) as ImageAtom;
  return (
    <section className="section bg-paper">
      <div className="wrap grid items-center gap-9 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className={`${card} overflow-hidden border border-rule bg-white p-2.5 shadow-[0_30px_60px_-40px_rgb(14_15_17/0.45)] sm:p-3`} data-reveal="">
            <Img image={img.image} sizes="(min-width: 1024px) 480px, 60vw" className="h-auto max-h-[520px] w-full rounded-[10px] object-cover" />
          </div>
        </div>
        <div className="lg:col-span-7">
          <Dash />
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={ctx.settings} className="lede mt-6 max-w-[40rem]" />
        </div>
      </div>
    </section>
  );
}

/** A list: numbered rows beside the heading, or (every second list) numbered cards on dark. */
function Points({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const items = list?.items || [];
  if (ctx.index % 2 === 0)
    return (
      <section className="section bg-white">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Dash />
              {h && <Heading atom={h} />}
              <Texts atoms={before} settings={ctx.settings} className="lede mt-6" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <ol className="border-t border-rule">
              {items.map((it, i) => (
                <li key={it._key} className="flex items-baseline gap-5 border-b border-rule py-5 lg:gap-8 lg:py-6" data-reveal="" style={delay(Math.min(i, 5) * 50)}>
                  <span className="w-8 shrink-0 font-serif text-[14px] font-semibold tracking-[0.06em] text-accent" aria-hidden="true">{two(i + 1)}</span>
                  <div className="font-serif text-[1.1rem] font-semibold leading-snug tracking-[-0.015em] text-ink lg:text-[1.3rem]"><RichText value={it.body} plain /></div>
                </li>
              ))}
            </ol>
            <Texts atoms={after} settings={ctx.settings} className="mt-7" />
          </div>
        </div>
      </section>
    );
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5"><Dash />{h && <Heading atom={h} />}</div>
          <Texts atoms={before} settings={ctx.settings} className="lede lg:col-span-7 lg:pt-9" />
        </div>
        <ol className="mt-9 grid gap-3 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-4">
          {items.map((it, i) => (
            <li key={it._key} className={`${card} flex items-start gap-4 border border-white/12 bg-coal p-5 transition-colors duration-300 hover:border-accent lg:block lg:p-8`} data-reveal="" style={delay((i % 3) * 70)}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-serif text-[13px] font-semibold text-onaccent" aria-hidden="true">{two(i + 1)}</span>
              <div className="font-serif text-[1.08rem] font-semibold leading-snug tracking-[-0.015em] text-white lg:mt-6 lg:text-[1.25rem]"><RichText value={it.body} plain /></div>
            </li>
          ))}
        </ol>
        <Texts atoms={after} settings={ctx.settings} className="lede mt-9 max-w-[44rem]" />
      </div>
    </section>
  );
}

/** "Why choose" list: every reason shown at once, ticked, in two columns. */
function Why({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const { settings } = ctx;
  return (
    <section className="section on-dark bg-coal">
      <div className="wrap grid gap-9 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Dash />
          {h && <Heading atom={h} />}
          <Texts atoms={before} settings={settings} className="lede mt-6" />
          <Texts atoms={after} settings={settings} className="lede mt-6" />
          <QuoteButton formKey={settings.headerCta.formKey} className="btn mt-8">{settings.headerCta.label}</QuoteButton>
        </div>
        <ul className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-7 lg:gap-4">
          {(list?.items || []).map((it, i, all) => (
            <li key={it._key} className={`${card} flex items-start gap-4 border border-white/12 bg-night p-5 lg:p-6 ${all.length % 2 && i === all.length - 1 ? "sm:col-span-2" : ""}`} data-reveal="" style={delay((i % 2) * 70)}>
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-onaccent" aria-hidden="true"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /></span>
              <div className="font-serif text-[1.02rem] font-semibold leading-snug tracking-[-0.01em] text-white lg:text-[1.1rem]"><RichText value={it.body} plain /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Process steps as a numbered line beside the page's photo. */
function Process({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const rest = s.atoms.filter((a) => a._type !== "box");
  const photo = boxes.find((b) => b.image)?.image || ctx.photo;
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5"><Dash />{h && <Heading atom={h} />}</div>
          <Texts atoms={rest} settings={ctx.settings} className="lede lg:col-span-7 lg:pt-9" />
        </div>
        <div className="mt-9 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-16">
          {photo && (
            <div className="lg:col-span-5">
              <div className={`${card} relative aspect-[16/10] overflow-hidden lg:sticky lg:top-32 lg:aspect-[4/5]`} data-reveal="">
                <Img image={{ ...photo, alt: "" }} fill sizes="(min-width: 1024px) 480px, 60vw" className="object-cover" />
              </div>
            </div>
          )}
          <ol className={photo ? "lg:col-span-7" : "lg:col-span-12"}>
            {boxes.map((b, i) => (
              <li key={b._key} className="relative flex gap-5 pb-8 last:pb-0 lg:gap-7 lg:pb-10" data-reveal="" style={delay(Math.min(i, 4) * 60)}>
                {i < boxes.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[21px] top-11 w-px bg-rule lg:left-[25px] lg:top-[52px]" />}
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night font-serif text-[13px] font-semibold text-white lg:h-[52px] lg:w-[52px] lg:text-[14px]" aria-hidden="true">{two(i + 1)}</span>
                <div className="pt-1.5 lg:pt-2.5">
                  <h3 className="h3">{b.title}</h3>
                  <div className="mt-2 max-w-[38rem] text-[15.5px] leading-[1.75]">{b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Questions as plain rows that open, under thin rules. */
export function FaqRows({ faq, limit }: { faq: FaqAtom; limit?: number }) {
  return (
    <div className="border-t border-rule">
      {faq.items.slice(0, limit).map((it, i) => (
        <details key={it._key} className="group border-b border-rule" open={i === 0}>
          <summary className="flex items-center justify-between gap-5 py-5 lg:py-6">
            <h3 className="font-serif text-[1.08rem] font-semibold leading-snug tracking-[-0.015em] text-ink lg:text-[1.25rem]">{it.question}</h3>
            <Plus />
          </summary>
          <div className="pb-6 pr-4 text-[15.5px] leading-[1.8] lg:pr-16"><RichText value={it.answer} /></div>
        </details>
      ))}
    </div>
  );
}

function Faq({ s }: { s: Section }) {
  const h = heading(s);
  const faq = s.atoms.find(is("faq")) as FaqAtom;
  return (
    <section className="section bg-paper">
      <div className={`wrap ${h ? "grid gap-8 lg:grid-cols-12 lg:gap-16" : "max-w-[920px]"}`}>
        {h && <div className="lg:col-span-4"><div className="lg:sticky lg:top-32"><Dash /><Heading atom={h} /></div></div>}
        <div className={h ? "lg:col-span-8" : ""}><FaqRows faq={faq} /></div>
      </div>
    </section>
  );
}

/** A few questions from the FAQ page, with a link to the rest. */
export function V5FaqTeaser({ faq, title, href }: { faq: FaqAtom; title: string; href: string }) {
  return (
    <section className="section bg-tint">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Dash />
          <h2 className="h2" data-reveal=""><Accent text={title} /></h2>
          <Link href={href} className="btn group mt-7">FAQ<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <div className="lg:col-span-8"><FaqRows faq={faq} limit={4} /></div>
      </div>
    </section>
  );
}

function Contact({ s }: { s: Section }) {
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const img = s.atoms.find(is("img"));
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <ul className={`grid gap-3 lg:gap-4 ${boxes.length > 1 ? "sm:grid-cols-2" : ""} ${boxes.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {boxes.map((b, i) => (
            <li key={b._key} data-reveal="" style={delay(i * 70)}>
              <a href={b.href} className={`${card} group flex h-full flex-col gap-6 border border-rule bg-white p-6 transition-colors duration-300 hover:border-accent lg:p-9`}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onaccent"><Icon name={/^mailto:/.test(b.href || "") ? "mail" : "phone"} className="h-5 w-5" /></span>
                <span>
                  <span className="block text-[11.5px] font-bold uppercase tracking-[0.22em] text-soft">{b.title}</span>
                  <span className="mt-2 block break-words font-serif text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere] lg:text-[1.6rem]">{b.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {img && <div className={`${card} relative mt-4 min-h-[300px] overflow-hidden border border-rule bg-white`}><Img image={img.image} fill sizes="(min-width: 1024px) 1200px, 100vw" className="object-contain p-8" /></div>}
      </div>
    </section>
  );
}

/** The closing band: heading, phone number and the form on the page's photo, darkened. */
function Cta({ s, ctx, form }: { s: Section; ctx: Ctx; form?: FormDef }) {
  const h = heading(s);
  const { settings } = ctx;
  return (
    <section id="form" className="on-dark relative isolate overflow-hidden bg-night">
      {ctx.photo && <Img image={{ ...ctx.photo, alt: "" }} fill sizes="(max-width: 767px) 34vw, 60vw" className="-z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/92" />
      <div className="wrap section grid items-start gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="lg:sticky lg:top-32">
          <Dash />
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[32rem]" />
          <a href={telHref(settings.phoneE164)} className="mt-8 inline-flex items-center gap-4" data-reveal="">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onaccent lg:h-14 lg:w-14"><Icon name="phone" className="h-5 w-5" /></span>
            <span className="font-serif text-[1.7rem] font-semibold tracking-[-0.03em] text-white lg:text-[2.3rem]">{settings.phone}</span>
          </a>
        </div>
        {form && (
          <div className={`${card} border-t-4 border-accent bg-white p-5 text-body shadow-[0_50px_100px_-50px_rgb(0_0_0/0.9)] sm:p-9`} data-reveal="">
            <LeadForm form={form} phone={settings.phone} />
          </div>
        )}
      </div>
    </section>
  );
}

export function V5Section({ s, ctx }: { s: Section; ctx: Ctx }) {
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

/** The certification as one red card. */
export function V5Certified({ title, text, settings, joined }: { title: string; text: string; settings: SiteSettings; joined?: boolean }) {
  return (
    <section className={`bg-paper pb-14 lg:pb-24 ${joined ? "" : "pt-14 lg:pt-24"}`}>
      <div className="wrap">
        <div className={`${card} grid items-center gap-6 bg-accent p-7 text-white lg:grid-cols-[auto_1fr_auto] lg:gap-12 lg:p-12`} data-reveal="">
          <h2 className="flex items-center gap-4 font-serif text-[clamp(2rem,1.4rem+2.6vw,3.4rem)] font-semibold leading-none tracking-[-0.035em] text-white">
            <span className="grid h-[1.15em] w-[1.15em] shrink-0 place-items-center rounded-full bg-white text-accent"><Icon name="check" className="h-[0.5em] w-[0.5em]" strokeWidth={3.2} /></span>{title}
          </h2>
          <p className="max-w-[32rem] font-serif text-[1.08rem] font-medium leading-snug text-white lg:text-[1.3rem]">{text}</p>
          <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-white justify-self-start">{settings.headerCta.label}</QuoteButton>
        </div>
      </div>
    </section>
  );
}

/** Current offers as two tickets. */
export function V5Offers({ items, settings }: { items: { title: string; text: string }[]; settings: SiteSettings }) {
  if (!items.length) return null;
  return (
    <section className="section bg-tint">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">Offers</h2>
        <ul className={`mt-8 grid gap-3 lg:mt-12 lg:gap-4 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
          {items.map((o, i) => (
            <li key={o.title} className={`${card} flex flex-col justify-between gap-7 border border-rule bg-white p-6 lg:gap-10 lg:p-10`} data-reveal="" style={delay(i * 80)}>
              <div>
                <p className="inline-flex rounded-full bg-accent px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-onaccent">{o.title}</p>
                <p className="mt-5 font-serif text-[clamp(1.35rem,1.1rem+1.1vw,2rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">{o.text}</p>
              </div>
              <QuoteButton formKey={settings.headerCta.formKey} className="btn self-start">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4" /></QuoteButton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
