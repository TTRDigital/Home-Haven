import type { Atom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto, roofPhotos } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "./Accent";
import { Dash, FlashCard, SectionView, layoutOf } from "./Sections";
import { Icon } from "@/components/ui/Icon";
import { GalleryGrid } from "./GalleryGrid";

/**
 * Every page: a full photo banner with the page's one H1, then its sections laid out by what
 * they hold (components/page/Sections.tsx). The home and About pages add the giant strip of
 * service names and the services as flash cards; the home page adds the reasons and the gallery.
 */
export async function PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
  const home = page.path === "/";
  const [first, ...others] = page.sections;
  // The banner takes the opening words: the H1, a sub-heading if the page has one, and the first paragraph.
  const lead: Atom[] = [];
  const rest: Atom[] = [];
  let paras = 0;
  for (const a of first?.atoms || []) {
    if (!rest.length && a._type === "hdg") lead.push(a);
    else if (!rest.length && a._type === "rt" && paras === 0) { lead.push(a); paras++; }
    else rest.push(a);
  }
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others];
  const photo = page.heroImage || pagePhoto();
  const menuLabel = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label;
  const services = home || page.path === "/about" ? await serviceCards(settings) : { label: "", cards: [] };
  const why = home ? await homeWhy() : undefined;

  // The section with the form closes the page; the extras sit just before it
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => <SectionView key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;

  return (
    <>
      <Banner lead={lead} image={photo} eyebrow={home ? settings.tagline : menuLabel || page.title} settings={settings} tall={home} />
      {home && <Highlights items={settings.highlights || []} />}
      {sections.slice(0, cut).map(view)}
      {(home || page.path === "/new-page") && <Offers items={(settings.offers || []).slice(0, home ? 9 : 1)} settings={settings} />}
      {services.cards.length > 0 && <Giant items={services.cards.map((c) => c.title)} />}
      {services.cards.length > 0 && <Services label={services.label} cards={services.cards} />}
      {why && <SectionView s={why} ctx={{ settings, photo, index: 0 }} />}
      {home && <Gallery images={galleryPhotos()} />}
      {home && <ReviewsSection settings={settings} />}
      {sections.slice(cut).map(view)}
    </>
  );
}

/** Full photo banner, edge to edge under the clear header: a short red rule, the headline, the opening words and two buttons. */
function Banner({ lead, image, eyebrow, settings, tall }: { lead: Atom[]; image: ImgT | null; eyebrow?: string; settings: SiteSettings; tall: boolean }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
  return (
    <section className={`on-dark relative isolate flex flex-col justify-center overflow-hidden bg-night ${tall ? "min-h-[100svh]" : "min-h-[640px] md:min-h-[min(760px,92svh)]"}`}>
      {image && <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 100vw" quality={90} className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "linear-gradient(90deg, rgba(12,16,19,.9) 0%, rgba(12,16,19,.62) 42%, rgba(12,16,19,.2) 100%), linear-gradient(180deg, rgba(12,16,19,.55) 0%, rgba(12,16,19,0) 30%, rgba(12,16,19,.5) 100%)" }} />
      <div className="wrap pb-16 pt-32 lg:pb-20 lg:pt-36">
        <div className="max-w-[820px]">
          <span className="rise mb-6 block h-1 w-12 rounded-full bg-accent" style={d(80)} aria-hidden="true" />
          {eyebrow && <p className="rise text-[11.5px] font-bold uppercase tracking-[0.26em] text-white/80" style={d(120)}>{eyebrow}</p>}
          {h1 && <h1 className="h1 rise mt-4" style={d(200)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-5 max-w-[640px] font-serif text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-white/90 md:text-[1.6rem]" style={d(300)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-6 line-clamp-4 max-w-[600px] text-white/85 md:line-clamp-none" style={d(380)}><RichText value={text.body} /></div>}
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={d(460)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4" /></QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A slim dark strip under the home banner: credentials and standing offers, each with a check. */
export function Highlights({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="on-dark border-t border-white/10 bg-night">
      <ul className="wrap grid grid-cols-2 lg:flex lg:justify-between">
        {items.map((t) => (
          <li key={t} className={`flex items-center gap-3 py-5 font-serif text-[14px] font-semibold tracking-[-0.01em] text-white lg:py-6 lg:text-[15px]`}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-onaccent"><Icon name="check" className="h-3 w-3" strokeWidth={2.6} /></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Current offers: one card each, the first in red, with the quote button. */
export function Offers({ items, settings }: { items: { title: string; text: string }[]; settings: SiteSettings }) {
  if (!items.length) return null;
  return (
    <section className="on-dark bg-night py-16 lg:py-24">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">Offers</h2>
        <ul className={`mt-10 grid gap-4 lg:gap-5 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
          {items.map((o, i) => (
            <li key={o.title} className={`relative flex flex-col justify-between gap-10 overflow-hidden rounded-[26px] p-8 md:p-11 ${i === 0 ? "bg-accent text-onaccent" : "bg-coal ring-1 ring-white/10"}`} data-reveal="" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
              <p className={`text-[11.5px] font-bold uppercase tracking-[0.24em] ${i === 0 ? "text-onaccent/80" : "text-sand"}`}>{o.title}</p>
              <div>
                <p className={`font-serif text-[clamp(1.5rem,1.2rem+1.3vw,2.3rem)] font-semibold leading-[1.12] tracking-[-0.03em] ${i === 0 ? "text-onaccent" : "text-white"}`}>{o.text}</p>
                <QuoteButton formKey={settings.headerCta.formKey} className={`btn mt-8 ${i === 0 ? "!bg-night !text-white !shadow-none" : ""}`}>{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4" /></QuoteButton>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The service names as giant outlined words moving across a red band. */
export function Giant({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <li key={i} className="flex items-center"><span className="giant whitespace-nowrap px-6 md:px-10">{t}</span><span className="h-3 w-3 rounded-full bg-night" aria-hidden="true" /></li>
      ))}
    </ul>
  );
  return <div className="overflow-hidden bg-accent py-5 md:py-7"><div className="marquee" style={{ "--dur": "60s" } as React.CSSProperties}>{row(false)}{row(true)}</div></div>;
}

/** The roof page's "Why Choose" section, shown on the home page too (the live site's words). */
export async function homeWhy(): Promise<Section | undefined> {
  const roof = await getPage("/new-page");
  return roof?.sections.find((s) => s.atoms.some((a) => a._type === "hdg" && /^why choose/i.test(a.text)));
}

export type Card = { href: string; title: string; text: string; photo: ImgT | null };

/**
 * The flash cards of the home and About pages. With several service pages in the menu: one card per
 * service (its menu name, photo and opening words). With roofing alone: one card per kind of roof
 * the roof page lists, under that list's own heading, each leading to the roof page.
 */
export async function serviceCards(settings: SiteSettings, href: (h: string) => string = (h) => h): Promise<{ label: string; cards: Card[] }> {
  const group = settings.headerNav.find((n) => n.children?.length);
  if (group) {
    const pages = await Promise.all(group.children!.map((c) => getPage(c.href)));
    return {
      label: group.label,
      cards: group.children!.map((c, i) => {
        const rt = pages[i]?.sections[0]?.atoms.find((a) => a._type === "rt");
        return { href: href(c.href), title: c.label, text: rt && rt._type === "rt" ? plainText(rt.body as never) : "", photo: pages[i]?.heroImage || null };
      }),
    };
  }
  const roof = await getPage("/new-page");
  const section = roof?.sections.find((s) => s.atoms.some((a) => a._type === "hdg" && /^roofing materials/i.test(a.text)));
  const list = section?.atoms.find((a) => a._type === "list");
  if (!roof || !section || !list || list._type !== "list") return { label: "", cards: [] };
  const photos = roofPhotos();
  const pool = photos.length ? photos : roof.heroImage ? [roof.heroImage] : [];
  const h = section.atoms.find((a) => a._type === "hdg");
  return {
    label: h && h._type === "hdg" ? h.text : roof.title,
    cards: list.items.map((it, i) => ({ href: href("/new-page"), title: plainText(it.body as never), text: "", photo: pool.length ? pool[i % pool.length] : null })),
  };
}

export function Services({ label, cards }: { label: string; cards: Card[] }) {
  const n = String(cards.length).padStart(2, "0");
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        <Dash />
        <h2 className="h2" data-reveal="">{label}</h2>
        <ol className="stack mt-12" style={{ "--n": cards.length } as React.CSSProperties}>
          {cards.map((c, i) => (
            <li key={`${c.href}-${i}`} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
              <FlashCard number={String(i + 1).padStart(2, "0")} total={n} title={c.title} body={c.text ? <p>{c.text}</p> : null} photo={c.photo} href={c.href} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Gallery({ images }: { images: ImgT[] }) {
  // A gallery needs a few pictures to be worth showing; it returns once real job photos are in
  if (images.length < 3) return null;
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <GalleryGrid images={images} head={<h2 className="h2" data-reveal="">Gallery</h2>} />
      </div>
    </section>
  );
}
