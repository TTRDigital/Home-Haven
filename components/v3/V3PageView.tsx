import Link from "next/link";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import type { Atom, BoxAtom, FaqAtom, Img as ImgT, Page, Section, SiteSettings } from "@/lib/types";
import { pagePhoto } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Heading, Texts, delay, heading, is, layoutOf, split, two } from "@/components/page/Sections";
import { Giant, homeWhy, serviceCards } from "@/components/page/PageView";
import { Accent } from "@/components/page/Accent";

/**
 * Third version of every page (under /v3): the same words on white pages with serif headings.
 * The banner photo runs to the screen edge with the first offer floating on it, the kinds of roof
 * swap a photo as you point at them, and the reasons and the form sit in solid red and dark panels.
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
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;
  const offers = home ? settings.offers || [] : page.path === "/new-page" ? (settings.offers || []).slice(0, 1) : [];

  return (
    <div className="bg-white">
      <Hero lead={lead} image={photo} label={home ? settings.tagline || "" : label} settings={settings} home={home} offer={home ? settings.offers?.[0] : undefined} />
      {kinds.cards.length > 0 && <div className="v3-band"><Giant items={kinds.cards.map((c) => c.title)} /></div>}
      {sections.slice(0, cut).map((s) => <View key={s._key} s={s} ctx={ctx} />)}
      {kinds.cards.length > 0 && <Kinds label={kinds.label} items={kinds.cards} />}
      {offers.length > 0 && <Offers items={offers} settings={settings} />}
      {why && <View s={why} ctx={ctx} />}
      {home && <ReviewsSection settings={settings} />}
      {sections.slice(cut).map((s) => <View key={s._key} s={s} ctx={ctx} />)}
    </div>
  );
}

/** Words on the left; on the right the photo runs to the screen edge, with the first fact and the first offer floating on it. */
function Hero({ lead, image, label, settings, home, offer }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; home: boolean; offer?: { title: string; text: string } }) {
  const h = lead.find(is("hdg"));
  const text = lead.find(is("rt"));
  const facts = settings.highlights || [];
  return (
    <section className="relative overflow-hidden border-b border-rule">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent/[0.07] blur-3xl" />
      <div className={`relative grid items-stretch lg:grid-cols-2 ${home ? "lg:min-h-[600px]" : ""}`}>
        <div className={`rise flex flex-col justify-center px-5 py-10 md:px-10 lg:ml-auto lg:w-full lg:max-w-[640px] lg:py-16 lg:pr-16`}>
          {label && <p className="eyebrow">{label}</p>}
          {h && <h1 className={`h1 mt-5 ${home ? "" : "!text-[clamp(2.4rem,1.5rem+3vw,4.2rem)]"}`}><Accent text={h.text} /></h1>}
          {text && <div className="lede mt-6 max-w-[34rem]"><RichText value={text.body} /></div>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <QuoteButton formKey={settings.headerCta.formKey} className="btn group">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-ghost"><Icon name="phone" className="h-4 w-4 text-accent" />{settings.phone}</a>
          </div>
        </div>
        {image && (
          <div className={`relative mx-5 mb-10 md:mx-10 lg:m-0 ${home ? "min-h-[340px]" : "min-h-[300px] lg:min-h-[460px]"}`}>
            <div className="absolute inset-0 overflow-hidden rounded-[24px] bg-tint lg:rounded-none lg:rounded-bl-[120px]">
              <Img image={image} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="hero-zoom object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/45 via-transparent to-transparent" />
            </div>
            {facts[0] && <p className="fade-up absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13.5px] font-semibold text-ink shadow-[0_18px_40px_-18px_rgb(12_16_19/0.5)] lg:right-10 lg:top-10"><Check />{facts[0]}</p>}
            {offer && (
              <div className="fade-up absolute bottom-4 left-4 max-w-[19rem] rounded-[18px] bg-white p-5 shadow-[0_30px_60px_-25px_rgb(12_16_19/0.55)] lg:-left-12 lg:bottom-14 lg:p-7">
                <p className="eyebrow">{offer.title}</p>
                <p className="mt-2 font-serif text-[1.25rem] leading-snug text-ink lg:text-[1.5rem]">{offer.text}</p>
              </div>
            )}
          </div>
        )}
      </div>
      {home && facts.length > 0 && (
        <ul className="wrap relative grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule py-7 md:flex md:flex-wrap md:justify-between">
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
  if (kind === "why") {
    const h = heading(s);
    const { list, before, after } = split(s);
    return (
      <section className="section">
        <div className="wrap">
          <div className="v3-red relative overflow-hidden rounded-[28px] bg-accent px-6 py-10 text-white md:px-14 md:py-14" data-reveal="">
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-white/10" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-40 h-[320px] w-[320px] rounded-full bg-night/10" />
            <div className="relative grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div>
                {h && <Heading atom={h} />}
                <Texts atoms={before} settings={settings} className="mt-5 text-[16.5px] text-white/85" />
              </div>
              <div>
                {list && (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {list.items.map((it, i) => (
                      <li key={it._key} className="flex items-start gap-3 rounded-[14px] bg-white px-5 py-4 text-[15.5px] font-semibold leading-snug text-ink shadow-[0_18px_40px_-24px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:-translate-y-1" data-reveal="" style={delay(Math.min(i, 8) * 50)}><Check />{plainText(it.body as never)}</li>
                    ))}
                  </ul>
                )}
                <Texts atoms={after} settings={settings} className="mt-8 text-[15.5px] leading-[1.8] text-white/90" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (kind === "points") {
    const { list } = split(s);
    return (
      <Rows s={s} ctx={ctx}>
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
          <ol className={`mt-9 grid gap-5 sm:grid-cols-2 ${boxes.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {boxes.map((b, i) => (
              <li key={b._key} className="group relative overflow-hidden rounded-[20px] border border-rule bg-white p-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_40px_70px_-40px_rgb(12_16_19/0.45)]" data-reveal="" style={delay(i * 70)}>
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
                <p className="font-serif text-[3.4rem] italic leading-none text-accent" aria-hidden="true">{two(i + 1)}</p>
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
        <div className={`wrap grid items-center gap-10 lg:gap-16 ${img ? "lg:grid-cols-2" : "max-w-[900px]"}`}>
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
      <section id="form" className="section">
        <div className="wrap">
          <div className="on-dark relative isolate overflow-hidden rounded-[28px] bg-night px-6 py-10 md:px-14 md:py-14">
            {ctx.photo && <Img image={{ ...ctx.photo, alt: "" }} fill sizes="(max-width: 767px) 34vw, 60vw" className="-z-20 object-cover" />}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/88" />
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                {h && <Heading atom={h} />}
                <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[30rem]" />
                <a href={telHref(settings.phoneE164)} className="mt-8 inline-flex items-center gap-4 font-serif text-[1.9rem] text-white md:text-[2.4rem]"><span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onaccent"><Icon name="phone" className="h-5 w-5" /></span>{settings.phone}</a>
              </div>
              {form && <div className="rounded-[20px] bg-white p-6 text-body shadow-[0_50px_100px_-50px_rgb(0_0_0/0.9)] sm:p-10" data-reveal=""><LeadForm form={form} phone={settings.phone} /></div>}
            </div>
          </div>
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
  if (!heading(s)) return <Statement s={s} ctx={ctx} />;
  return <Rows s={s} ctx={ctx} />;
}

/**
 * A run of paragraphs with no heading of its own (the About page's second part): a red panel with
 * the company's line and its confirmed facts on the left, the words on the right with the first
 * paragraph set large.
 */
function Statement({ s, ctx }: { s: Section; ctx: Ctx }) {
  const { settings } = ctx;
  const [first, ...more] = s.atoms.filter(is("rt"));
  const others = s.atoms.filter((a) => a._type === "btn" || more.some((m) => m._key === a._key));
  const facts = settings.highlights || [];
  return (
    <section className="section">
      <div className="wrap grid items-stretch gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        <div className="v3-red relative overflow-hidden rounded-[28px] bg-accent p-8 text-white md:p-11" data-reveal="">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[320px] w-[320px] rounded-full bg-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-[280px] w-[280px] rounded-full bg-night/10" />
          <div className="relative flex h-full flex-col justify-between gap-10">
            {settings.tagline && <p className="font-serif text-[clamp(1.9rem,1.4rem+1.8vw,2.9rem)] italic leading-[1.1] text-white">{settings.tagline}</p>}
            <ul className="grid gap-3">
              {facts.map((f) => <li key={f} className="flex items-center gap-3 border-t border-white/25 pt-3 text-[15.5px] font-semibold text-white"><span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-accent"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>{f}</li>)}
            </ul>
          </div>
        </div>
        <div className="rounded-[28px] bg-paper p-8 md:p-11" data-reveal="" style={delay(80)}>
          {first && <div className="v3-lead font-serif text-[clamp(1.3rem,1.1rem+0.8vw,1.75rem)] leading-[1.4] text-ink"><RichText value={first.body} /></div>}
          <Texts atoms={others} settings={settings} className="mt-6 text-[16.5px] leading-[1.8]" />
        </div>
      </div>
    </section>
  );
}

/** The kinds of roof installed: big serif rows, and the photo beside them changes with the row you point at. */
function Kinds({ label, items }: { label: string; items: { href: string; title: string; photo: ImgT | null }[] }) {
  return (
    <section className="section">
      <div className="v3-kinds wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="h2" data-reveal=""><Accent text={label} /></h2>
          <ul className="mt-8 border-t border-rule">
            {items.map((c, i) => (
              <li key={`${c.title}-${i}`} className="border-b border-rule" data-reveal="" style={delay(i * 50)}>
                <Link href={c.href} className="group flex items-center gap-6 py-6 transition-[padding] duration-300 hover:pl-3">
                  <span className="w-8 font-serif text-[1rem] italic text-accent" aria-hidden="true">{two(i + 1)}</span>
                  <span className="font-serif text-[1.6rem] leading-tight text-ink transition-colors duration-300 group-hover:text-accent md:text-[2.2rem]">{c.title}</span>
                  <span className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full border border-rule text-ink transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-onaccent"><Icon name="arrow" className="h-4 w-4" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[28px] bg-tint lg:block" aria-hidden="true">
          {items.map((c, i) => c.photo && <div key={i} className="v3-kind-photo absolute inset-0"><Img image={{ ...c.photo, alt: "" }} fill sizes="600px" className="object-cover" /></div>)}
        </div>
      </div>
    </section>
  );
}

function Offers({ items, settings }: { items: { title: string; text: string }[]; settings: SiteSettings }) {
  return (
    <section className="pb-[44px] lg:pb-[68px]">
      <ul className={`wrap grid gap-5 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {items.map((o, i) => (
          <li key={o.title} className={`flex flex-col items-start rounded-[24px] p-8 transition-transform duration-500 hover:-translate-y-1.5 md:p-11 ${i === 0 ? "v3-red bg-accent text-white" : "border border-rule bg-white"}`} data-reveal="" style={delay(i * 70)}>
            <p className="eyebrow">{o.title}</p>
            <p className={`mb-8 mt-5 font-serif text-[clamp(1.6rem,1.2rem+1.5vw,2.5rem)] leading-[1.15] ${i === 0 ? "text-white" : "text-ink"}`}>{o.text}</p>
            <QuoteButton formKey={settings.headerCta.formKey} className={`btn btn-sm mt-auto ${i === 0 ? "btn-white" : ""}`}>{settings.headerCta.label}</QuoteButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
