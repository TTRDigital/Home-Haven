import Link from "next/link";
import type { Atom, BoxAtom, FaqAtom, FormDef, HeadingAtom, ImageAtom, ListAtom, Section, SiteSettings } from "@/lib/types";
import { plainText, telHref } from "@/lib/site";
import type { Picker } from "@/lib/photos";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { FeatureSwitch } from "./FeatureSwitch";
import { ProcessSteps } from "./ProcessSteps";

/**
 * The page layout engine: each section of a page is laid out by what it holds, not by a
 * template per page. A section with the form closes the page; questions become an accordion;
 * numbered steps get the sticky process card; lists become checklists; neighbouring checklist
 * sections share one feature switch; a section with a picture is a split; anything else is running text.
 */
export type Layout = "cta" | "faq" | "process" | "contact" | "split" | "checklist" | "story";

const is = <T extends Atom["_type"]>(t: T) => (a: Atom): a is Extract<Atom, { _type: T }> => a._type === t;

export function layoutOf(s: Section): Layout {
  const a = s.atoms;
  if (a.some(is("form"))) return "cta";
  if (a.some(is("faq"))) return "faq";
  const boxes = a.filter(is("box"));
  if (boxes.length && boxes.every((b) => b.href)) return "contact";
  if (boxes.length >= 2) return "process";
  if (a.some(is("img"))) return "split";
  if (a.some(is("list"))) return "checklist";
  return "story";
}

/** Sections in page order, with runs of two or more checklist sections grouped for the feature switch. */
export type Block = { layout: Layout | "switch"; sections: Section[] };
export function blocksOf(sections: Section[]): Block[] {
  const out: Block[] = [];
  for (const s of sections) {
    const layout = layoutOf(s);
    const prev = out[out.length - 1];
    if (layout === "checklist" && prev && (prev.layout === "checklist" || prev.layout === "switch")) { prev.layout = "switch"; prev.sections.push(s); }
    else out.push({ layout, sections: [s] });
  }
  return out;
}

/** The last word of a heading (or its second sentence) is set in italic: the look's one flourish. */
export function Accent({ text }: { text: string }) {
  const t = text.trim();
  const two = t.match(/^(.+?[.!?])\s+(.+)$/);
  if (two) return <>{two[1]} <em>{two[2]}</em></>;
  const cut = t.lastIndexOf(" ");
  if (cut < 0) return <>{t}</>;
  return <>{t.slice(0, cut)} <em>{t.slice(cut + 1)}</em></>;
}

function Heading({ atom, className = "h2" }: { atom: HeadingAtom; className?: string }) {
  const Tag = (atom.level === 1 ? "h1" : atom.level === 2 ? "h2" : "h3") as "h1" | "h2" | "h3";
  return <Tag className={className} data-reveal=""><Accent text={atom.text} /></Tag>;
}

/** Text atoms of a section in order (paragraphs and buttons), without its heading. */
function Texts({ atoms, settings, className = "" }: { atoms: Atom[]; settings: SiteSettings; className?: string }) {
  const parts = atoms.filter((a) => a._type === "rt" || a._type === "btn");
  if (!parts.length) return null;
  return (
    <div className={`grid gap-5 ${className}`} data-reveal="" style={{ "--d": "80ms" } as React.CSSProperties}>
      {parts.map((a) =>
        a._type === "rt" ? <RichText key={a._key} value={a.body} /> : a._type === "btn" ? <div key={a._key} className="pt-2"><Button atom={a} settings={settings} /></div> : null,
      )}
    </div>
  );
}

function Button({ atom, settings, ghost = true }: { atom: Extract<Atom, { _type: "btn" }>; settings: SiteSettings; ghost?: boolean }) {
  const cls = `btn ${ghost ? "btn-ghost" : ""}`;
  if (atom.formKey || atom.href === "/contact-5#form") return <QuoteButton formKey={atom.formKey || settings.headerCta.formKey} className={cls}>{atom.label}</QuoteButton>;
  return <Link href={atom.href || "/"} className={`${cls} group`}>{atom.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>;
}

function Checklist({ list }: { list: ListAtom }) {
  return (
    <ul className="grid">
      {list.items.map((it, i) => (
        <li key={it._key} className="flex items-start gap-4 border-b border-rule py-4 text-ink first:pt-0 last:border-b-0 last:pb-0" data-reveal="" style={{ "--d": `${i * 50}ms` } as React.CSSProperties}>
          <span className="mt-[3px] grid h-6 w-6 shrink-0 place-items-center rounded-full bg-tint text-accent"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.2} /></span>
          <RichText value={it.body} plain />
        </li>
      ))}
    </ul>
  );
}

const heading = (s: Section) => s.atoms.find(is("hdg"));
const afterList = (s: Section) => { const i = s.atoms.findIndex(is("list")); return i < 0 ? { before: s.atoms, list: undefined, after: [] as Atom[] } : { before: s.atoms.slice(0, i), list: s.atoms[i] as ListAtom, after: s.atoms.slice(i + 1) }; };

type Ctx = { settings: SiteSettings; pick: Picker; tone: "paper" | "tint" };
const bg = (tone: Ctx["tone"]) => (tone === "tint" ? "bg-tint" : "bg-paper");

/* ---- Layouts ---- */

function Story({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>{h ? <Heading atom={h} /> : <span className="hidden h-px w-24 bg-soft lg:mt-4 lg:block" aria-hidden="true" />}</div>
        <Texts atoms={s.atoms} settings={ctx.settings} className="lede max-w-[46rem]" />
      </div>
    </section>
  );
}

function Split({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const img = s.atoms.find(is("img")) as ImageAtom;
  const tall = (img.image.height || 1) > (img.image.width || 1);
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-[72px]">
        <div>
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={ctx.settings} className="mt-6 max-w-[34rem]" />
        </div>
        <div className={`frame relative ${tall ? "mx-auto aspect-[4/5] w-full max-w-[520px]" : "aspect-[4/3]"}`} data-unveil="">
          <Img image={img.image} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}

function ChecklistSection({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const { before, list, after } = afterList(s);
  const photo = h ? ctx.pick(h.text) : null;
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-[128px]">
          {h && <Heading atom={h} />}
          <Texts atoms={before} settings={ctx.settings} className="mt-6" />
          {photo && (
            <div className="frame relative mt-9 hidden aspect-[4/3] lg:block" data-unveil="">
              <Img image={photo} fill sizes="480px" className="object-cover" />
            </div>
          )}
        </div>
        <div>
          <div className={`card p-6 sm:p-9 lg:p-12 ${ctx.tone === "paper" ? "!border-transparent bg-tint" : ""}`}>
            {list && <Checklist list={list} />}
          </div>
          <Texts atoms={after} settings={ctx.settings} className="mt-7 max-w-[40rem]" />
        </div>
      </div>
    </section>
  );
}

function Switch({ sections, ctx }: { sections: Section[]; ctx: Ctx }) {
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap" data-reveal="">
        <FeatureSwitch
          items={sections.map((s) => {
            const { before, list, after } = afterList(s);
            const h = heading(s);
            return {
              key: s._key,
              title: h ? <Accent text={h.text} /> : null,
              body: (
                <div className="grid gap-7">
                  <Texts atoms={before} settings={ctx.settings} className="lede" />
                  {list && <Checklist list={list} />}
                  <Texts atoms={after} settings={ctx.settings} />
                </div>
              ),
            };
          })}
        />
      </div>
    </section>
  );
}

function Process({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const rest = s.atoms.filter((a) => a._type !== "box");
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap">
        <ProcessSteps
          head={<>{h && <Heading atom={h} />}<Texts atoms={rest} settings={ctx.settings} className="mt-6 max-w-[30rem]" /></>}
          steps={boxes.map((b) => ({ key: b._key, title: b.title, text: b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null }))}
        />
      </div>
    </section>
  );
}

function Faq({ s, ctx }: { s: Section; ctx: Ctx }) {
  const h = heading(s);
  const faq = s.atoms.find(is("faq")) as FaqAtom;
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap max-w-[920px]">
        {h && <Heading atom={h} className="h2 mb-10" />}
        <div className="border-t border-rule">
          {faq.items.map((it, i) => (
            <details key={it._key} className="group border-b border-rule" open={i === 0} data-reveal="" style={{ "--d": `${Math.min(i, 6) * 40}ms` } as React.CSSProperties}>
              <summary className="flex items-start justify-between gap-6 py-6 transition-colors hover:text-accent">
                <h2 className="h3 !text-[1.3rem] sm:!text-[1.5rem]">{it.question}</h2>
                <span aria-hidden="true" className="relative mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors group-open:border-accent group-open:bg-accent group-open:text-white">
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h10" /><path d="M6 1v10" className="origin-center transition-transform duration-300 group-open:scale-y-0" /></svg>
                </span>
              </summary>
              <div className="max-w-[46rem] pb-7 pr-12"><RichText value={it.answer} /></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ s, ctx }: { s: Section; ctx: Ctx }) {
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  const img = s.atoms.find(is("img"));
  return (
    <section className={`section ${bg(ctx.tone)}`}>
      <div className="wrap grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <ul className="grid gap-4">
          {boxes.map((b, i) => (
            <li key={b._key} data-reveal="" style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
              <a href={b.href} className="card group flex items-center justify-between gap-6 p-7 transition-[border-color,box-shadow] duration-300 hover:border-ink/70 hover:shadow-[0_24px_50px_-36px_rgb(43_45_47/0.55)] sm:p-9">
                <span>
                  <span className="eyebrow">{b.title}</span>
                  <span className="mt-3 block break-all font-serif text-[1.55rem] leading-tight text-ink sm:text-[2rem]">{b.text}</span>
                </span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white"><Icon name={/^mailto:/.test(b.href || "") ? "mail" : "phone"} className="h-5 w-5" /></span>
              </a>
            </li>
          ))}
        </ul>
        {img && (
          <div className="frame relative aspect-[4/3] !bg-white" data-unveil="">
            <Img image={img.image} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-contain p-6" />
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
    <section id="form" className={`section ${bg(ctx.tone)}`}>
      <div className="wrap grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div className="lg:sticky lg:top-[128px]">
          {h && <Heading atom={h} />}
          <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[32rem]" />
          <a href={telHref(settings.phoneE164)} className="btn btn-ghost mt-8" data-reveal=""><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
        </div>
        {form && (
          <div className="card p-6 shadow-[0_30px_70px_-50px_rgb(43_45_47/0.5)] sm:p-10" data-reveal="">
            <LeadForm form={form} phone={settings.phone} />
          </div>
        )}
      </div>
    </section>
  );
}

/** One block of the page, in the tone the page rhythm gives it (white, light tint, white...). */
export function BlockView({ block, ctx }: { block: Block; ctx: Ctx }) {
  const s = block.sections[0];
  switch (block.layout) {
    case "cta": return <Cta s={s} ctx={ctx} form={ctx.settings.forms.find((f) => f.formKey === s.atoms.find(is("form"))?.formKey) || ctx.settings.forms[0]} />;
    case "faq": return <Faq s={s} ctx={ctx} />;
    case "process": return <Process s={s} ctx={ctx} />;
    case "contact": return <Contact s={s} ctx={ctx} />;
    case "split": return <Split s={s} ctx={ctx} />;
    case "switch": return <Switch sections={block.sections} ctx={ctx} />;
    case "checklist": return <ChecklistSection s={s} ctx={ctx} />;
    default: return <Story s={s} ctx={ctx} />;
  }
}

export const sectionText = (s: Section) => s.atoms.map((a) => (a._type === "rt" ? plainText(a.body as never) : "")).join(" ");
