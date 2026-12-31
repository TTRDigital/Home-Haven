import Link from "next/link";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import type { Atom, FaqAtom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { GAF } from "@/content/updates";
import { SectionView, delay, is, layoutOf } from "@/components/page/Sections";
import { Gallery, Giant, Offers, Services, homeWhy, serviceCards } from "@/components/page/PageView";

/**
 * Second version of every page (under /v2): the same live words and the same layout engine as
 * the main site, in a bolder design with more on each screen: a banner with the quote form in it,
 * a moving strip of services, the stacking flash cards and a few questions from the FAQ page on the home page.
 */
export const V2 = "/v2";
export const v2href = (href: string) => (href.startsWith("/") ? `${V2}${href === "/" ? "" : href}` : href);

export async function V2PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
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
  const inV2 = (a: Atom): Atom => (a._type === "btn" && a.href ? { ...a, href: v2href(a.href) } : a);
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others].map((x) => ({ ...x, atoms: x.atoms.map(inV2) }));
  const photo = page.heroImage || pagePhoto();
  const services = home || page.path === "/about" ? await serviceCards(settings, v2href) : { label: "", cards: [] };
  const why = home ? await homeWhy() : undefined;
  // The glass bar at the foot of the home banner: the confirmed facts, the GAF certification first
  const facts = home ? (settings.highlights || []).slice(0, 3) : [];
  const badge = (settings.highlights || []).find((t) => /gaf/i.test(t));
  const faqPage = home ? await getPage("/faq-1") : undefined;
  const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => <SectionView key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;

  return (
    <div className="v2">
      <Hero lead={lead} image={photo} label={home ? settings.tagline || "" : label} settings={settings} facts={facts} badge={badge} />
      {badge && (home || /^\/(new-page$|roof-repairs$|roofing-)/.test(page.path)) && <Certified title={badge} text={GAF} settings={settings} />}
      {sections.slice(0, cut).map(view)}
      {(home || page.path === "/new-page") && <Offers items={(settings.offers || []).slice(0, home ? 9 : 1)} settings={settings} />}
      {services.cards.length > 0 && <Giant items={services.cards.map((c) => c.title)} />}
      {services.cards.length > 0 && <Services label={services.label} cards={services.cards} />}
      {why && <SectionView s={why} ctx={{ settings, photo, index: 0 }} />}
      {home && <Gallery images={galleryPhotos()} />}
      {home && <ReviewsSection settings={settings} />}
      {home && faq && faqPage && <FaqTeaser faq={faq} title={plainHeading(faqPage)} />}
      {sections.slice(cut).map(view)}
    </div>
  );
}

export const plainHeading = (p: Page) => p.sections.flatMap((s) => s.atoms).find(is("hdg"))?.text || p.title;

/** Banner: the photo edge to edge, everything centred on it, and on the home page three facts on a glass bar at its foot. */
function Hero({ lead, image, label, settings, facts, badge }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; facts: string[]; badge?: string }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 100vw" className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(16,24,34,.62) 0%, rgba(16,24,34,.5) 45%, rgba(16,24,34,.78) 100%)" }} />
      <div className={`wrap flex flex-col items-center pt-36 text-center lg:pt-44 ${facts.length ? "min-h-[92svh] pb-10" : "pb-20 lg:pb-28"}`}>
        <div className="my-auto flex flex-col items-center">
          {badge && <p className="rise mb-4 inline-flex items-center gap-2.5 rounded-full bg-accent py-2 pl-2 pr-5 font-serif text-[13px] font-bold uppercase tracking-[0.1em] text-onaccent shadow-[0_18px_40px_-14px_rgb(218_41_28/0.8)] md:text-[14.5px]" style={delay(40)}><span className="grid h-7 w-7 place-items-center rounded-full bg-white text-accent"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /></span>{badge}</p>}
          {label && <p className="chip rise" style={delay(100)}>{label}</p>}
          {h1 && <h1 className="h1 rise mt-7 max-w-[1000px] !text-[clamp(2.9rem,7.4vw,6.6rem)] !leading-[1.02]" style={delay(200)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-6 max-w-[680px] font-serif text-[1.35rem] leading-snug text-white md:text-[1.7rem]" style={delay(300)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-6 line-clamp-4 max-w-[640px] md:line-clamp-none" style={delay(380)}><RichText value={text.body} /></div>}
          <div className="rise mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row" style={delay(460)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
        {facts.length > 0 && (
          <ul className="rise mt-12 grid w-full max-w-[1080px] rounded-[24px] border border-white/15 bg-white/10 text-left backdrop-blur-md sm:grid-cols-3" style={delay(600)}>
            {facts.map((f, i) => (
              <li key={i} className="flex items-center gap-4 border-white/15 px-6 py-4 max-sm:border-t max-sm:first:border-t-0 sm:border-l sm:py-6 sm:first:border-l-0">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-4 w-4" strokeWidth={3} /></span>
                <span className="font-serif text-[16px] font-semibold leading-snug text-white md:text-[17.5px]">{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** The certification, large, in a red band right under the banner (the roof page's own sentence about it). */
export function Certified({ title, text, settings }: { title: string; text: string; settings: SiteSettings }) {
  return (
    <section className="relative overflow-hidden bg-accent text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full bg-white/10" />
      <div className="wrap relative grid items-center gap-6 py-12 lg:grid-cols-[auto_1fr_auto] lg:gap-14 lg:py-16">
        <h2 className="flex items-center gap-5 font-serif text-[clamp(2.4rem,1.6rem+3.6vw,4.6rem)] font-semibold leading-none tracking-[-0.04em] text-white" data-reveal="">
          <span className="grid h-[1.1em] w-[1.1em] shrink-0 place-items-center rounded-full bg-white text-accent"><Icon name="check" className="h-[0.5em] w-[0.5em]" strokeWidth={3.2} /></span>
          {title}
        </h2>
        <p className="max-w-[30rem] font-serif text-[1.15rem] font-medium leading-snug text-white md:text-[1.4rem]" data-reveal="" style={delay(80)}>{text}</p>
        <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-white justify-self-start">{settings.headerCta.label}</QuoteButton>
      </div>
    </section>
  );
}

/** A few questions from the FAQ page, with a link to the rest (the FAQ page's own words). */
export function FaqTeaser({ faq, title, href = v2href("/faq-1") }: { faq: FaqAtom; title: string; href?: string }) {
  return (
    <section className="section bg-tint">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 className="h2" data-reveal=""><Accent text={title} /></h2>
          <Link href={href} className="btn group mt-9">FAQ<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <div className="grid gap-3">
          {faq.items.slice(0, 4).map((it, i) => (
            <details key={it._key} className="group rounded-[18px] bg-white px-6 md:px-8" open={i === 0} data-reveal="" style={delay(i * 60)}>
              <summary className="flex items-center justify-between gap-6 py-6">
                <h3 className="text-[1.15rem] font-bold text-ink md:text-[1.3rem]">{it.question}</h3>
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tint text-ink transition-all duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-onaccent"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h10M6 1v10" /></svg></span>
              </summary>
              <div className="pb-7 pr-10"><RichText value={it.answer} /></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
