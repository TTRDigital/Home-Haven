import Link from "next/link";
import type { Atom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { telHref } from "@/lib/site";
import { GAF } from "@/content/updates";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { Dash, SectionView, delay, is, layoutOf } from "@/components/page/Sections";
import { Gallery, Offers, homeWhy, serviceCards, type Card } from "@/components/page/PageView";
import { Certified, FaqTeaser, plainHeading } from "@/components/v2/V2PageView";
import { ServiceExplorer } from "./ServiceExplorer";

/**
 * Fifth version of every page (under /v5): a second dark option beside /v4, in charcoal rather
 * than navy and with a different order. The home banner shows four of the services as photos next
 * to the headline, the facts run across a moving line, and the services are explored from a list
 * (a swipe row on phones) instead of a grid.
 */
export const V5 = "/v5";
export const v5href = (href: string) => (href.startsWith("/") ? `${V5}${href === "/" ? "" : href}` : href);

export async function V5PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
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
  const inV5 = (a: Atom): Atom => (a._type === "btn" && a.href ? { ...a, href: v5href(a.href) } : a);
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others].map((x) => ({ ...x, atoms: x.atoms.map(inV5) }));
  const photo = page.heroImage || pagePhoto();
  const services = await serviceCards(settings, v5href);
  const why = home ? await homeWhy() : undefined;
  const faqPage = home ? await getPage("/faq-1") : undefined;
  const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => <SectionView key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;
  const badge = (settings.highlights || []).find((t) => /gaf/i.test(t));
  const roofing = /^\/(new-page$|roof-repairs$|roofing-)/.test(page.path);
  const here = v5href(page.path);
  const explorer = home || page.path === "/about";
  const head = <><Dash /><h2 className="h2" data-reveal="">{services.label}</h2></>;

  return (
    <div className="v5">
      {home ? <HomeHero lead={lead} cards={services.cards} settings={settings} /> : <PageHero lead={lead} image={photo} label={label} settings={settings} />}
      <Facts items={settings.highlights || []} />
      {explorer && <ServiceExplorer items={services.cards} head={head} />}
      {sections.slice(0, cut).map(view)}
      {badge && (home || roofing) && <Certified title={badge} text={GAF} settings={settings} />}
      {(home || page.path === "/new-page") && <Offers items={(settings.offers || []).slice(0, home ? 9 : 1)} settings={settings} />}
      {why && <SectionView s={why} ctx={{ settings, photo, index: 0 }} />}
      {home && <Gallery images={galleryPhotos()} />}
      {home && <Towns settings={settings} />}
      {home && faq && faqPage && <FaqTeaser faq={faq} title={plainHeading(faqPage)} href={v5href("/faq-1")} />}
      {!explorer && <More label={services.label} cards={services.cards.filter((c) => c.href !== here)} />}
      {sections.slice(cut).map(view)}
    </div>
  );
}

/** Home banner: the headline and buttons on the left; four services as a block of photos on the right. */
function HomeHero({ lead, cards, settings }: { lead: Atom[]; cards: Card[]; settings: SiteSettings }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const shown = cards.filter((c) => c.photo);
  // Roofing first, then three other kinds of work
  const pick = [shown[0], ...shown.slice(1).filter((c) => !/roof/i.test(c.title))].filter(Boolean).slice(0, 4);
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 -z-10 h-[560px] w-[560px] rounded-full bg-accent/20 blur-[130px]" />
      <div className="wrap grid items-center gap-10 pb-12 pt-28 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-14 lg:pb-20 lg:pt-36">
        <div>
          {settings.tagline && <p className="eyebrow rise !text-white" style={delay(60)}>{settings.tagline}</p>}
          {h1 && <h1 className="h1 rise mt-6 !text-[clamp(2.9rem,6.4vw,6rem)] !leading-[1]" style={delay(160)}><Accent text={h1.text} /></h1>}
          {text && <div className="lede rise mt-6 max-w-[560px]" style={delay(260)}><RichText value={text.body} /></div>}
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={delay(340)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn group">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
        <ul className="rise grid grid-cols-2 gap-3 lg:gap-4" style={delay(240)}>
          {pick.map((c, i) => (
            <li key={c.href} className={i % 3 === 0 ? "lg:translate-y-6" : ""}>
              <Link href={c.href} className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-[20px] p-4 ring-1 ring-white/10 lg:rounded-[26px] lg:p-6 ${i % 3 === 0 ? "h-[170px] lg:h-[300px]" : "h-[170px] lg:h-[240px]"}`}>
                {c.photo && <Img image={{ ...c.photo, alt: "" }} fill priority={i < 2} sizes="(min-width: 1024px) 330px, 34vw" className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" />}
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/30 to-transparent" />
                <span className="mb-2 block h-1 w-8 rounded-full bg-accent transition-all duration-500 group-hover:w-14" aria-hidden="true" />
                <span className="font-serif text-[1.05rem] font-semibold leading-tight tracking-[-0.02em] text-white lg:text-[1.4rem]">{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Other pages: the words on the dark half, the page's photo on the other half with a slanted edge. */
function PageHero({ lead, image, label, settings }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && (
        <div className="absolute inset-0 -z-20 lg:left-[46%] lg:[clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]">
          <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 60vw" className="hero-zoom object-cover" />
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/85 lg:bg-transparent lg:bg-gradient-to-r lg:from-night lg:via-night lg:via-45% lg:to-night/10" />
      <div className="wrap pb-14 pt-32 lg:pb-24 lg:pt-44">
        <div className="max-w-[620px]">
          {label && <p className="eyebrow rise !text-white" style={delay(60)}>{label}</p>}
          {h1 && <h1 className="h1 rise mt-6 !text-[clamp(2.5rem,5vw,4.6rem)] !leading-[1.02]" style={delay(160)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-5 font-serif text-[1.3rem] leading-snug text-white md:text-[1.55rem]" style={delay(240)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-6" style={delay(300)}><RichText value={text.body} /></div>}
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={delay(380)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The confirmed facts as one moving line. */
function Facts({ items }: { items: string[] }) {
  if (!items.length) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <li key={i} className="flex items-center gap-3 whitespace-nowrap px-6 font-serif text-[14.5px] font-semibold uppercase tracking-[0.08em] text-onaccent md:px-9 md:text-[16px]">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-accent"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>{t}
        </li>
      ))}
    </ul>
  );
  return <div className="overflow-hidden bg-accent py-4"><div className="marquee" style={{ "--dur": "38s" } as React.CSSProperties}>{row(false)}{row(true)}</div></div>;
}

/** The area served, large, with the town pages as a list of links in columns. */
function Towns({ settings }: { settings: SiteSettings }) {
  if (!settings.towns?.length) return null;
  return (
    <section className="on-dark section bg-night">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">{settings.areaServed.join(" · ")}</h2>
        <ul className="mt-10 grid grid-cols-2 border-l border-t border-white/12 sm:grid-cols-3 lg:grid-cols-5">
          {settings.towns.map((t) => (
            <li key={t.href} className="border-b border-r border-white/12">
              <Link href={v5href(t.href)} className="group flex items-center justify-between gap-3 px-4 py-5 font-serif text-[15.5px] font-semibold text-white transition-colors duration-300 hover:bg-accent hover:text-onaccent lg:px-6 lg:py-6">{t.label}<Icon name="arrow" className="h-4 w-4 opacity-50 transition-all group-hover:translate-x-1 group-hover:opacity-100" /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Under a service page: the other services as a row of links. */
function More({ label, cards }: { label: string; cards: Card[] }) {
  if (!cards.length) return null;
  return (
    <section className="on-dark border-t border-white/10 bg-coal py-12 lg:py-16">
      <div className="wrap flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        <h2 className="h3 shrink-0 !text-white">{label}</h2>
        <ul className="flex flex-wrap gap-2.5">
          {cards.map((c) => <li key={c.href}><Link href={c.href} className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-5 py-2.5 font-serif text-[14.5px] font-semibold text-white transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-onaccent">{c.title}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
