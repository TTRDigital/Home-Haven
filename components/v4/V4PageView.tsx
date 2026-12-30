import Link from "next/link";
import type { Atom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { telHref } from "@/lib/site";
import { GAF } from "@/content/updates";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { Dash, SectionView, delay, is, layoutOf } from "@/components/page/Sections";
import { Highlights, Offers, homeWhy, serviceCards, type Card } from "@/components/page/PageView";
import { Certified, FaqTeaser, plainHeading } from "@/components/v2/V2PageView";
import { BeforeAfter, type Pair } from "./BeforeAfter";

/**
 * Fourth version of every page (under /v4), after the client's reply: the dark theme they chose,
 * laid out for a general contractor that leads with roofing. The home banner names every service
 * and carries the quote form, the facts sit in a strip under it, and all services follow at once
 * as a grid of photo tiles with the roof first and largest.
 */
export const V4 = "/v4";
export const v4href = (href: string) => (href.startsWith("/") ? `${V4}${href === "/" ? "" : href}` : href);

export async function V4PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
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
  const inV4 = (a: Atom): Atom => (a._type === "btn" && a.href ? { ...a, href: v4href(a.href) } : a);
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others].map((x) => ({ ...x, atoms: x.atoms.map(inV4) }));
  const photo = page.heroImage || pagePhoto();
  const services = await serviceCards(settings, v4href);
  const why = home ? await homeWhy() : undefined;
  // The roof page's process steps, shown on the home page too (the live site's words)
  const process = home ? (await getPage("/new-page"))?.sections.find((x) => layoutOf(x) === "process") : undefined;
  const faqPage = home ? await getPage("/faq-1") : undefined;
  const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => <SectionView key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;
  const badge = (settings.highlights || []).find((t) => /gaf/i.test(t));
  const roofing = /^\/(new-page$|roof-repairs$|roofing-)/.test(page.path);
  const grid = home || page.path === "/about";
  const here = v4href(page.path);

  return (
    <div className="v2 v4">
      <Hero lead={lead} image={photo} label={label} names={services.cards.map((c) => c.title)} settings={settings} home={home} />
      <Highlights items={settings.highlights || []} />
      {home && <Trusted settings={settings} />}
      {grid && <ServiceGrid label={services.label} cards={services.cards} />}
      {sections.slice(0, cut).map(view)}
      {badge && (home || roofing) && <Certified title={badge} text={GAF} settings={settings} />}
      {(home || page.path === "/new-page") && <Offers items={(settings.offers || []).slice(0, home ? 9 : 1)} settings={settings} />}
      {why && <SectionView s={why} ctx={{ settings, photo, index: 0 }} />}
      {!grid && <ServiceGrid label={services.label} cards={services.cards.filter((c) => c.href !== here)} compact />}
      {home && process && <Steps s={process} />}
      {home && <Work settings={settings} />}
      {home && <Trust settings={settings} />}
      {(home || page.path === "/contact-5") && <Area settings={settings} />}
      {home && faq && faqPage && <FaqTeaser faq={faq} title={plainHeading(faqPage)} href={v4href("/faq-1")} />}
      {sections.slice(cut).map(view)}
    </div>
  );
}

/**
 * Banner. Home: the service names in a line, the headline and the phone on the left, the quote
 * form on the right. Other pages: the page's name, headline, opening words and two buttons.
 */
function Hero({ lead, image, label, names, settings, home }: { lead: Atom[]; image: ImgT | null; label: string; names: string[]; settings: SiteSettings; home: boolean }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const form = settings.forms.find((f) => f.formKey === "quick") || settings.forms[0];
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 100vw" className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "linear-gradient(100deg, rgba(7,17,31,.94) 0%, rgba(7,17,31,.78) 45%, rgba(7,17,31,.5) 100%)" }} />
      <div className={`wrap grid items-center gap-10 pt-32 lg:gap-16 lg:pt-40 ${home ? "pb-12 lg:grid-cols-[minmax(0,1fr)_470px] lg:pb-16 lg:pt-32" : "pb-16 lg:pb-24"}`}>
        <div className="max-w-[760px]">
          {home ? (
            <ul className="rise flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-bold uppercase tracking-[0.2em] text-white/85" style={delay(60)}>
              {names.map((n, i) => <li key={n} className="flex items-center gap-3">{i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />}{n}</li>)}
            </ul>
          ) : (
            label && <p className="chip rise" style={delay(60)}>{label}</p>
          )}
          {h1 && <h1 className={`h1 rise mt-6 ${home ? "!text-[clamp(2.8rem,6vw,5.6rem)]" : "!text-[clamp(2.5rem,5vw,4.6rem)]"} !leading-[1.02]`} style={delay(160)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-5 max-w-[620px] font-serif text-[1.3rem] leading-snug text-white md:text-[1.6rem]" style={delay(240)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-6 max-w-[600px]" style={delay(300)}><RichText value={text.body} /></div>}
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={delay(380)}>
            {!home && <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>}
            <a href={telHref(settings.phoneE164)} className={`btn ${home ? "" : "btn-glass"}`}><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
        {home && form && (
          <div className="rise rounded-[26px] bg-white p-6 text-body shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)] ring-4 ring-accent/90 sm:p-7" style={delay(300)}>
            <p className="mb-5 font-serif text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-ink">{settings.popupHeading}</p>
            <LeadForm form={form} phone={settings.phone} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Every service as a photo tile, the roof first and largest. `compact`: a single row of small tiles under a service page. */
function ServiceGrid({ label, cards, compact }: { label: string; cards: Card[]; compact?: boolean }) {
  if (!cards.length) return null;
  return (
    <section className="on-dark section bg-night">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">{label}</h2>
        <ul className={`mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-10 lg:gap-5 ${compact ? "lg:grid-cols-4" : "lg:auto-rows-[230px] lg:grid-cols-4"}`}>
          {cards.map((c, i) => {
            const big = !compact && i === 0;
            const wide = !compact && i === cards.length - 1 && cards.length % 4 === 0;
            return (
              <li key={c.href} className={big ? "col-span-2 lg:row-span-2" : wide ? "lg:col-span-2" : !compact && cards.length % 2 === 0 && i === cards.length - 1 ? "max-lg:col-span-2" : ""} data-reveal="" style={delay(Math.min(i, 7) * 50)}>
                <Link href={c.href} className={`group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-[18px] bg-coal p-4 ring-1 ring-white/10 transition-transform duration-500 hover:-translate-y-1.5 sm:rounded-[22px] sm:p-6 ${big ? "min-h-[260px] lg:min-h-[320px] lg:p-9" : compact ? "min-h-[130px] sm:min-h-[170px]" : "min-h-[150px] sm:min-h-[210px]"}`}>
                  {c.photo ? <Img image={{ ...c.photo, alt: "" }} fill sizes={big ? "(min-width: 1024px) 640px, 60vw" : "(min-width: 1024px) 320px, 34vw"} className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" /> : <span aria-hidden="true" className="absolute -right-16 -top-16 -z-20 h-56 w-56 rounded-full bg-accent/30 blur-3xl transition-transform duration-700 group-hover:scale-150" />}
                  <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/55 to-night/5" />
                  <span aria-hidden="true" className="absolute right-3 top-3 grid h-9 w-9 place-items-center sm:right-5 sm:top-5 sm:h-11 sm:w-11 rounded-full bg-white/10 text-white backdrop-blur transition-all duration-300 group-hover:bg-accent group-hover:text-onaccent"><Icon name="arrow" className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0" /></span>
                  <span className="mb-3 block h-1 w-9 rounded-full bg-accent transition-all duration-500 group-hover:w-16" aria-hidden="true" />
                  <span className={`font-serif font-semibold leading-tight tracking-[-0.03em] text-white ${big ? "text-[1.8rem] lg:text-[2.8rem]" : "text-[1.05rem] sm:text-[1.35rem] lg:text-[1.5rem]"}`}>{c.title}</span>
                  {big && c.text && <span className="mt-3 line-clamp-3 max-w-[34rem] text-[15.5px] leading-relaxed text-white/80">{c.text}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** The area served and its town pages, as a row of links. */
function Area({ settings }: { settings: SiteSettings }) {
  if (!settings.towns?.length) return null;
  return (
    <section className="on-dark section border-y border-white/10 bg-coal">
      <div className="wrap grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div><Dash /><h2 className="h2" data-reveal="">{settings.areaServed.map((a, i) => <span key={a} className="block">{i === settings.areaServed.length - 1 ? <em>{a}</em> : a}</span>)}</h2></div>
        <ul className="flex flex-wrap gap-2.5">
          {settings.towns.map((t, i) => (
            <li key={t.href} data-reveal="" style={delay(i * 30)}><Link href={v4href(t.href)} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 font-serif text-[15px] font-semibold text-white transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-onaccent">{t.label}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Before and after, in place of the gallery. Until the client sends real pairs, the stand-in
 * photos are shown with a greyed copy as "before" so the layout can be judged.
 */
function Work({ settings }: { settings: SiteSettings }) {
  const real: Pair[] = settings.beforeAfter || [];
  const pairs: Pair[] = real.length ? real : galleryPhotos().slice(0, 3).map((im) => ({ before: { ...im, alt: "" }, after: im, placeholder: true }));
  if (!pairs.length) return null;
  return (
    <section className="on-dark section bg-night">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">Before and After</h2>
        <BeforeAfter pairs={pairs} />
      </div>
    </section>
  );
}

/** Stand-ins that show where reviews go. Never shown once real reviews are in the settings. */
const REVIEW_SLOTS = [0, 1, 2].map(() => ({ name: "Customer name", text: "A real customer review goes here, word for word.", source: "Google" }));

/** Trust: the confirmed credentials as tiles, then customer reviews. */
function Trust({ settings }: { settings: SiteSettings }) {
  const real = settings.reviews || [];
  const reviews = real.length ? real : REVIEW_SLOTS;
  const facts = settings.highlights || [];
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">Reviews</h2>
        {facts.length > 0 && (
          <ul className="mt-8 grid grid-cols-2 gap-2.5 lg:mt-10 lg:grid-cols-5 lg:gap-4">
            {facts.map((t, i) => (
              <li key={t} className={`flex items-center gap-3 rounded-[16px] bg-night px-4 py-4 font-serif text-[13.5px] font-semibold leading-tight text-white lg:px-5 lg:py-5 lg:text-[15px] ${facts.length % 2 && i === facts.length - 1 ? "max-lg:col-span-2" : ""}`}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /></span>{t}
              </li>
            ))}
          </ul>
        )}
        <ul className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {reviews.map((r, i) => (
            <li key={i} className={`flex w-[84%] shrink-0 snap-center flex-col justify-between gap-7 rounded-[22px] bg-white p-6 ring-1 ring-rule md:w-auto lg:p-8 ${real.length ? "" : "border-2 border-dashed border-rule ring-0"}`}>
              <div>
                <p aria-hidden="true" className="flex gap-1 text-accent">{[0, 1, 2, 3, 4].map((k) => <svg key={k} viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="currentColor"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.500 7.700l5.900-.8z" /></svg>)}</p>
                <p className={`mt-5 text-[16px] leading-[1.7] ${real.length ? "text-ink" : "text-soft"}`}>{r.text}</p>
              </div>
              <p className="font-serif text-[15px] font-semibold text-ink">{r.name}{r.source && <span className="ml-2 font-sans text-[13px] font-normal text-soft">{r.source}</span>}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Figures that still need the client's real numbers. Shown dashed, never as if they were real. */
const TRUST_SLOTS = [
  { name: "Google", line: "Rating to be added", strong: "Google Reviews", pending: true },
  { name: "Angi", line: "Rating to be added", strong: "Angi Reviews", pending: true },
];

/** The trust band under the banner: each place the company is rated or accredited, side by side. */
function Trusted({ settings }: { settings: SiteSettings }) {
  const facts = (settings.highlights || []).filter((t) => /gaf|bbb/i.test(t)).map((t) => ({ name: t.split(" ")[0], line: "", strong: t, pending: false, badge: true }));
  const real = (settings.trust || []).map((t) => ({ ...t, pending: false }));
  const items: { name: string; line: string; strong: string; pending: boolean; badge?: boolean; href?: string }[] = [...(real.length ? real : TRUST_SLOTS), ...facts];
  if (!items.length) return null;
  return (
    <section className="bg-paper py-12 lg:py-16">
      <div className="wrap">
        <h2 className="text-center font-serif text-[1.35rem] font-semibold tracking-[-0.02em] text-ink lg:text-[1.6rem]">Trusted by {settings.areaServed[0]} Homeowners</h2>
        <ul className={`mx-auto mt-7 grid gap-y-7 lg:mt-9 ${items.length === 3 ? "max-w-[900px] grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
          {items.map((t, i) => (
            <li key={t.name} className={`flex flex-col items-center px-3 text-center lg:border-l lg:border-rule lg:px-6 lg:first:border-l-0 ${items.length === 3 ? (i ? "border-l border-rule" : "") : i % 2 ? "max-lg:border-l max-lg:border-rule" : ""}`}>
              <p className={`font-serif text-[1.7rem] font-bold leading-none tracking-[-0.03em] lg:text-[2.1rem] ${t.pending ? "text-soft" : "text-ink"}`}>{t.name}</p>
              {t.badge ? <p aria-hidden="true" className="mt-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></p> : <p aria-hidden="true" className={`mt-2 flex gap-0.5 ${t.pending ? "text-rule" : "text-accent"}`}>{[0, 1, 2, 3, 4].map((k) => <svg key={k} viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" /></svg>)}</p>}
              {t.line ? <p className={`mt-3 text-[14px] leading-snug ${t.pending ? "italic text-soft" : "text-body"}`}>{t.line}</p> : <span className="mt-3 block" />}
              <p className="text-[14.5px] font-bold leading-snug text-ink">{t.href ? <a href={t.href} target="_blank" rel="noopener noreferrer" className="underline decoration-accent underline-offset-4">{t.strong}</a> : t.strong}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The process as a numbered line: circles joined by a line that warms to red, a card under each. */
function Steps({ s }: { s: Section }) {
  const h = s.atoms.find(is("hdg"));
  const intro = s.atoms.find(is("rt"));
  const boxes = s.atoms.filter(is("box"));
  const n = boxes.length;
  return (
    <section className="section bg-white">
      <div className="wrap">
        <div className="mx-auto max-w-[760px] text-center">
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          {intro && <div className="lede mt-5" data-reveal="" style={delay(80)}><RichText value={intro.body} /></div>}
        </div>
          <div role="list" className={`mt-10 grid gap-4 lg:mt-16 lg:gap-5 ${n === 3 ? "lg:grid-cols-3" : n === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
            {boxes.map((b, i) => {
              const last = i === n - 1;
              return (
                <div key={b._key} role="listitem" className="relative flex gap-4 lg:block" data-reveal="" style={delay(i * 90)}>
                  {!last && <span aria-hidden="true" className="absolute left-[calc(50%+34px)] right-[calc(-50%+34px-1.25rem)] top-[23px] hidden h-[3px] rounded-full lg:block" style={{ background: `linear-gradient(90deg, color-mix(in srgb, var(--color-night) ${100 - (i * 100) / (n - 1)}%, var(--color-accent)), color-mix(in srgb, var(--color-night) ${100 - ((i + 1) * 100) / (n - 1)}%, var(--color-accent)))` }} />}
                  {!last && <span aria-hidden="true" className="absolute bottom-[-1rem] left-[23px] top-12 w-[3px] rounded-full bg-rule lg:hidden" />}
                  <span className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full font-serif text-[17px] font-bold shadow-[0_0_0_6px_#fff,0_10px_24px_-8px_rgb(0_0_0/0.35)] lg:mx-auto ${last ? "bg-accent text-onaccent" : "bg-night text-white"}`}>{i + 1}</span>
                  <div className="flex-1 rounded-[20px] border border-rule bg-white p-5 lg:mt-7 lg:h-[calc(100%-76px)] lg:p-6">
                    <h3 className="font-serif text-[1.12rem] font-bold leading-snug tracking-[-0.015em] text-ink">{b.title}</h3>
                    <div className="mt-2.5 text-[15px] leading-[1.65] text-body">{b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null}</div>
                  </div>
                </div>
              );
            })}
          </div>
      </div>
    </section>
  );
}
