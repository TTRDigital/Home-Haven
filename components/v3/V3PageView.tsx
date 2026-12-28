import Link from "next/link";
import type { Atom, BoxAtom, FaqAtom, Img as ImgT, Page, Section, SiteSettings } from "@/lib/types";
import { pagePhoto } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Heading, Texts, delay, heading, is, layoutOf, split, two } from "@/components/page/Sections";
import { homeWhy, serviceCards } from "@/components/page/PageView";

/**
 * Third version of every page (under /v3): the same words in a light, quiet design. White pages,
 * serif headings, thin rules in place of cards and dark bands, one photo per page and the red
 * kept for the buttons and small marks.
 */
export const V3 = "/v3";
export const v3href = (href: string) => (href.startsWith("/") ? `${V3}${href === "/" ? "" : href}` : href);

type Ctx = { settings: SiteSettings; photo: ImgT | null };
const Check = () => <span aria-hidden="true" className="mt-[3px] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>;

export async function V3PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
  const home = page.path === "/";
  const [first, ...others] = page.sections;
  const lead: Atom[] = [];
  const rest: Atom[] = [];
  let paras = 0;
  for (const a of first?.atoms || []) {
    if (!rest.length && a._type === "hdg") lead.push(a);
    else if (!rest.length && a._type === "rt" && paras === 0) { lead.push(a); paras++; }
    else rest.push(a);
  }
  const inV3 = (a: Atom): Atom => (a._type === "btn" && a.href ? { ...a, href: v3href(a.href) } : a);
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others].map((x) => ({ ...x, atoms: x.atoms.map(inV3) }));
  const photo = page.heroImage || pagePhoto();
  const ctx: Ctx = { settings, photo };
  const kinds = home || page.path === "/about" ? await serviceCards(settings, v3href) : { label: "", cards: [] };
  const why = home ? await homeWhy() : undefined;
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  const label = settings.headerNav.find((n) => n.href === page.path)?.label || page.title;
  const offers = home ? settings.offers || [] : page.path === "/new-page" ? (settings.offers || []).slice(0, 1) : [];

  return (
    <div className="bg-white">
      <Hero lead={lead} image={photo} label={home ? settings.tagline || "" : label} settings={settings} home={home} />
      {sections.slice(0, cut).map((s) => <View key={s._key} s={s} ctx={ctx} />)}
      {kinds.cards.length > 0 && <Kinds label={kinds.label} items={kinds.cards} />}
      {offers.length > 0 && <Offers items={offers} settings={settings} />}
      {why && <View s={why} ctx={ctx} />}
      {sections.slice(cut).map((s) => <View key={s._key} s={s} ctx={ctx} />)}
    </div>
  );
}

/** Words on the left, one framed photo on the right, the confirmed facts in a row underneath. */
function Hero({ lead, image, label, settings, home }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; home: boolean }) {
  const h = lead.find(is("hdg"));
  const text = lead.find(is("rt"));
  const facts = settings.highlights || [];
  return (
    <section className="border-b border-rule">
      <div className={`wrap grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 ${home ? "lg:py-20" : "lg:py-16"}`}>
        <div className="rise">
          {label && <p className="eyebrow">{label}</p>}
          {h && <h1 className={`h1 mt-5 ${home ? "" : "!text-[clamp(2.3rem,1.5rem+2.8vw,3.9rem)]"}`}>{h.text}</h1>}
          {text && <div className="lede mt-6 max-w-[34rem]"><RichText value={text.body} /></div>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-ghost"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
        {image && (
          <div className={`relative overflow-hidden rounded-[20px] bg-tint ${home ? "aspect-[4/3] lg:aspect-[5/5.2]" : "aspect-[4/3]"}`}>
            <Img image={image} fill priority sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
          </div>
        )}
      </div>
      {home && facts.length > 0 && (
        <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule py-7 md:flex md:flex-wrap md:justify-between">
          {facts.map((f) => <li key={f} className="flex items-start gap-2.5 text-[14.5px] font-medium text-ink"><Check />{f}</li>)}
        </ul>
      )}
    </section>
  );
}

/** A section's heading in the left column and its content in the right, under a thin rule. */
function Rows({ s, ctx, children, tint }: { s: Section; ctx: Ctx; children?: React.ReactNode; tint?: boolean }) {
  const h = heading(s);
  const { before, after } = split(s);
  return (
    <section className={`section ${tint ? "bg-paper" : ""}`}>
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>{h && <Heading atom={h} />}</div>
        <div>
          <Texts atoms={before} settings={ctx.settings} className="lede" />
          {children}
          <Texts atoms={after} settings={ctx.settings} className="mt-8 text-[15.5px] leading-[1.8]" />
        </div>
      </div>
    </section>
  );
}

function View({ s, ctx }: { s: Section; ctx: Ctx }) {
  const kind = layoutOf(s);
  const { settings } = ctx;
  if (kind === "points" || kind === "why") {
    const { list } = split(s);
    return (
      <Rows s={s} ctx={ctx} tint={kind === "why"}>
        {list && (
          <ul className="mt-8 grid border-t border-rule sm:grid-cols-2 sm:gap-x-10">
            {list.items.map((it, i) => <li key={it._key} className="flex items-start gap-3 border-b border-rule py-4 text-[16px] font-medium text-ink" data-reveal="" style={delay(Math.min(i, 8) * 40)}><Check />{plainText(it.body as never)}</li>)}
          </ul>
        )}
      </Rows>
    );
  }
  if (kind === "process") {
    const h = heading(s);
    const boxes = s.atoms.filter(is("box")) as BoxAtom[];
    return (
      <section className="section bg-paper">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div>{h && <Heading atom={h} />}</div>
            <Texts atoms={s.atoms} settings={settings} className="lede" />
          </div>
          <ol className={`mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 ${boxes.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {boxes.map((b, i) => (
              <li key={b._key} className="border-t-2 border-ink pt-6" data-reveal="" style={delay(i * 70)}>
                <p className="font-serif text-[2.4rem] leading-none text-accent" aria-hidden="true">{two(i + 1)}</p>
                {b.title && <h3 className="h3 mt-5">{b.title}</h3>}
                <div className="mt-3 text-[15.5px] leading-[1.75]">{b.body ? <RichText value={b.body} /> : b.text}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }
  if (kind === "faq") {
    const h = heading(s);
    const faq = s.atoms.find(is("faq")) as FaqAtom;
    return (
      <section className="section">
        <div className="wrap max-w-[820px]">
          {h && <div className="mb-8"><Heading atom={h} /></div>}
          <div className="border-t border-rule">
            {faq.items.map((it, i) => (
              <details key={it._key} className="group border-b border-rule" open={i === 0}>
                <summary className="flex items-center justify-between gap-6 py-6">
                  <h2 className="font-serif text-[1.2rem] leading-snug text-ink md:text-[1.35rem]">{it.question}</h2>
                  <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-rule text-ink transition-transform duration-300 group-open:rotate-45"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h10M6 1v10" /></svg></span>
                </summary>
                <div className="pb-7 pr-10 text-[16px] leading-[1.8]"><RichText value={it.answer} /></div>
              </details>
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (kind === "contact") {
    const boxes = s.atoms.filter(is("box")) as BoxAtom[];
    const img = s.atoms.find(is("img"));
    return (
      <section className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <ul className="border-t border-rule">
            {boxes.map((b) => (
              <li key={b._key} className="border-b border-rule">
                <a href={b.href} className="group flex items-center justify-between gap-6 py-7">
                  <span><span className="eyebrow">{b.title}</span><span className="mt-2 block break-all font-serif text-[1.5rem] text-ink sm:text-[1.9rem]">{b.text}</span></span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-onaccent transition-transform duration-300 group-hover:translate-x-1"><Icon name={/^mailto:/.test(b.href || "") ? "mail" : "phone"} className="h-4 w-4" /></span>
                </a>
              </li>
            ))}
          </ul>
          {img && <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-paper"><Img image={img.image} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-contain p-8" /></div>}
        </div>
      </section>
    );
  }
  if (kind === "cta") {
    const h = heading(s);
    const key = s.atoms.find(is("form"))?.formKey;
    const form = settings.forms.find((f) => f.formKey === key) || settings.forms[0];
    return (
      <section id="form" className="section border-t border-rule bg-paper">
        <div className="wrap grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            {h && <Heading atom={h} />}
            <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[30rem]" />
            <a href={telHref(settings.phoneE164)} className="mt-8 inline-flex items-center gap-3 font-serif text-[1.9rem] text-ink md:text-[2.3rem]"><Icon name="phone" className="h-6 w-6 text-accent" />{settings.phone}</a>
          </div>
          {form && <div className="rounded-[20px] border border-rule bg-white p-6 sm:p-10"><LeadForm form={form} phone={settings.phone} /></div>}
        </div>
      </section>
    );
  }
  if (kind === "split") {
    const h = heading(s);
    const img = s.atoms.find(is("img"));
    return (
      <section className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {img && <div className="relative aspect-[4/5] max-h-[560px] w-full overflow-hidden rounded-[20px] bg-paper"><Img image={img.image} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-top" /></div>}
          <div>
            {h && <Heading atom={h} />}
            <Texts atoms={s.atoms} settings={settings} className="mt-6 text-[16.5px] leading-[1.8]" />
          </div>
        </div>
      </section>
    );
  }
  return <Rows s={s} ctx={ctx} />;
}

/** The kinds of roof installed, as a plain numbered list of links to the roof page. */
function Kinds({ label, items }: { label: string; items: { href: string; title: string }[] }) {
  return (
    <section className="section border-t border-rule">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <h2 className="h2" data-reveal="">{label}</h2>
        <ul className="border-t border-rule">
          {items.map((c, i) => (
            <li key={`${c.title}-${i}`} className="border-b border-rule" data-reveal="" style={delay(i * 50)}>
              <Link href={c.href} className="group flex items-center gap-6 py-6">
                <span className="w-8 font-serif text-[1rem] text-accent" aria-hidden="true">{two(i + 1)}</span>
                <span className="font-serif text-[1.5rem] leading-tight text-ink md:text-[1.9rem]">{c.title}</span>
                <Icon name="arrow" className="ml-auto h-5 w-5 text-soft transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Offers({ items, settings }: { items: { title: string; text: string }[]; settings: SiteSettings }) {
  return (
    <section className="section bg-paper">
      <ul className={`wrap grid gap-5 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {items.map((o, i) => (
          <li key={o.title} className="flex flex-col items-start rounded-[20px] border border-rule bg-white p-8 md:p-11" data-reveal="" style={delay(i * 70)}>
            <p className="eyebrow">{o.title}</p>
            <p className="mt-5 font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] leading-[1.2] text-ink">{o.text}</p>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-sm mt-8">{settings.headerCta.label}</QuoteButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
