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
import { Dash, delay, is, layoutOf } from "@/components/page/Sections";
import { homeWhy, serviceCards, type Card } from "@/components/page/PageView";
import { plainHeading } from "@/components/v2/V2PageView";
import { V5Certified, V5FaqTeaser, V5Offers, V5Section } from "./V5Sections";
import { Mosaic } from "./Mosaic";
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
  const view = (s: Section) => <V5Section key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;
  const badge = (settings.highlights || []).find((t) => /gaf/i.test(t));
  const roofing = /^\/(new-page$|roof-repairs$|roofing-)/.test(page.path);
  const here = v5href(page.path);
  const explorer = home || page.path === "/about";
  const head = <><Dash /><h2 className="h2" data-reveal="">{services.label}</h2></>;

  return (
    <div className="v5">
      {home ? <HomeHero lead={lead} image={photo} settings={settings} /> : <PageHero lead={lead} image={photo} label={label} settings={settings} />}
      <Facts items={settings.highlights || []} />
      {explorer && <ServiceExplorer items={services.cards} head={head} />}
      {sections.slice(0, cut).map(view)}
      {badge && (home || roofing) && <V5Certified title={badge} text={GAF} settings={settings} joined={home} />}
      {(home || page.path === "/new-page") && <V5Offers items={(settings.offers || []).slice(0, home ? 9 : 1)} settings={settings} />}
      {why && <V5Section s={why} ctx={{ settings, photo, index: 0 }} />}
      {home && <GalleryBlock />}
      {(home || page.path === "/contact-5") && <Towns settings={settings} />}
      {home && faq && faqPage && <V5FaqTeaser faq={faq} title={plainHeading(faqPage)} href={v5href("/faq-1")} />}
      {!explorer && <More label={services.label} cards={services.cards.filter((c) => c.href !== here)} />}
      {sections.slice(cut).map(view)}
    </div>
  );
}

/** Home banner, after the Alpha Hardscapes one: a full-screen photo, a dash, the headline and two round buttons. Centred on phones. */
function HomeHero({ lead, image, settings }: { lead: Atom[]; image: ImgT | null; settings: SiteSettings }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  return (
    <section className="on-dark relative isolate flex min-h-[88svh] items-center overflow-hidden bg-night lg:min-h-[92svh]">
      {image && <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 100vw" className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-night/70 via-night/45 to-night/75 lg:bg-gradient-to-r lg:from-night/80 lg:via-night/45 lg:to-night/10" />
      <div className="wrap pb-24 pt-32 text-center lg:pb-20 lg:pt-36 lg:text-left">
        <span aria-hidden="true" className="rise mx-auto block h-1.5 w-14 rounded-full bg-accent lg:mx-0" style={delay(60)} />
        {h1 && <h1 className="h1 rise mx-auto mt-7 max-w-[900px] !text-[clamp(2.9rem,7vw,6rem)] !leading-[1.02] lg:mx-0" style={delay(160)}>{h1.text}</h1>}
        <div className="rise mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start" style={delay(300)}>
          <QuoteButton formKey={settings.headerCta.formKey} className="btn group !h-[58px] !rounded-full !px-9 !text-[13.5px]">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></QuoteButton>
          <a href={telHref(settings.phoneE164)} className="btn btn-glass !h-[58px] !rounded-full !px-9 !text-[13.5px]"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
        </div>
      </div>
    </section>
  );
}

/** Other pages: the words on the dark half, the page's photo filling the other half. */
function PageHero({ lead, image, label, settings }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <div className="absolute inset-0 -z-20 lg:left-1/2"><Img image={image} fill priority sizes="(max-width: 767px) 60vw, 60vw" className="object-cover" /></div>}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/88 lg:bg-transparent lg:bg-gradient-to-r lg:from-night lg:from-50% lg:via-night/50 lg:via-[62%] lg:to-transparent" />
      <div className="wrap pb-12 pt-28 lg:pb-24 lg:pt-44">
        <div className="lg:max-w-[46%]">
          {label && <p className="eyebrow rise !text-white" style={delay(60)}>{label}</p>}
          {h1 && <h1 className="h1 rise mt-5 !text-[clamp(2.3rem,4.6vw,4.2rem)] !leading-[1.04] lg:mt-6" style={delay(160)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-4 font-serif text-[1.2rem] font-medium leading-snug text-white lg:mt-5 lg:text-[1.45rem]" style={delay(240)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-5 lg:mt-6" style={delay(300)}><RichText value={text.body} /></div>}
          <div className="rise mt-7 grid gap-3 sm:flex lg:mt-9" style={delay(380)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The confirmed facts as one even row of ticked cells. */
function Facts({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="on-dark border-y border-white/10 bg-coal">
      <ul className="wrap grid grid-cols-2 !px-0 md:!px-10 lg:grid-cols-5">
        {items.map((t, i) => (
          <li key={t} className={`flex items-center gap-3 border-white/10 px-5 py-4 font-serif text-[13.5px] font-semibold leading-tight text-white lg:justify-center lg:border-l lg:px-4 lg:py-6 lg:text-[14.5px] lg:last:border-r ${i % 2 ? "max-lg:border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${items.length % 2 && i === items.length - 1 ? "max-lg:col-span-2" : ""}`}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>{t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GalleryBlock() {
  const images = galleryPhotos();
  if (images.length < 3) return null;
  return (
    <section className="section bg-paper">
      <div className="wrap"><Dash /><h2 className="h2" data-reveal="">Gallery</h2><Mosaic images={images} /></div>
    </section>
  );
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
    <section className="on-dark border-t border-white/10 bg-night py-10 lg:py-14">
      <div className="wrap flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        <h2 className="h3 shrink-0 !text-white">{label}</h2>
        <ul className="flex flex-wrap gap-2.5">
          {cards.map((c) => <li key={c.href}><Link href={c.href} className="inline-flex items-center rounded-[10px] border border-white/20 bg-white/5 px-5 py-2.5 font-serif text-[14.5px] font-semibold text-white transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-onaccent">{c.title}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
