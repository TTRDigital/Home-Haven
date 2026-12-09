import type { Atom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "./Accent";
import { FlashCard, SectionView, layoutOf } from "./Sections";
import { GalleryGrid } from "./GalleryGrid";

/**
 * Every page: a full photo banner with the page's one H1, then its sections laid out by what
 * they hold (components/page/Sections.tsx). The home and About pages add the services as flash
 * cards; the home page adds the gallery.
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
  let sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others];
  // Home: the banner has only the H1 on the live page, so the About section's first paragraph opens the page
  if (home && !paras && sections[0]) {
    const i = sections[0].atoms.findIndex((a) => a._type === "rt");
    if (i >= 0) { lead.push(sections[0].atoms[i]); sections = [{ ...sections[0], atoms: sections[0].atoms.filter((_, j) => j !== i) }, ...sections.slice(1)]; }
  }

  const photo = page.heroImage || pagePhoto();
  const facts = home ? await homeFacts() : [];
  const menuLabel = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label;
  const showServices = home || page.path === "/about";
  const services = showServices ? await serviceCards(settings) : [];

  // The section with the form closes the page; the extras sit just before it
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => <SectionView key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />;

  return (
    <>
      <Banner lead={lead} image={photo} eyebrow={home ? settings.tagline : menuLabel || page.title} settings={settings} tall={home} facts={facts} />
      {sections.slice(0, cut).map(view)}
      {services.length > 0 && <Services label={settings.headerNav.find((n) => n.children?.length)?.label || ""} cards={services} />}
      {home && <Gallery images={galleryPhotos()} />}
      {sections.slice(cut).map(view)}
    </>
  );
}

/** Full photo banner in a rounded frame: the headline sits on the photo, bottom left; the words and buttons bottom right. */
function Banner({ lead, image, eyebrow, settings, tall, facts }: { lead: Atom[]; image: ImgT | null; eyebrow?: string; settings: SiteSettings; tall: boolean; facts: string[] }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
  return (
    <section className="bg-paper p-2 md:p-3">
      <div className={`on-dark relative isolate flex flex-col justify-end overflow-hidden rounded-[28px] bg-night md:rounded-[36px] ${tall ? "min-h-[calc(100svh-16px)] md:min-h-[calc(100svh-24px)]" : "min-h-[620px] md:min-h-[min(820px,calc(100svh-24px))]"}`}>
        {image && <Img image={image} fill priority sizes="100vw" quality={90} className="hero-zoom -z-20 object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, rgba(20,22,24,.45) 0%, rgba(20,22,24,.1) 24%, rgba(20,22,24,.38) 50%, rgba(20,22,24,.9) 100%)" }} />
        <div className="wrap grid gap-8 pb-7 pt-32 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:pb-14">
          <div>
            {eyebrow && <p className="eyebrow rise" style={d(100)}>{eyebrow}</p>}
            {h1 && <h1 className="h1 rise mt-5" style={d(200)}><Accent text={h1.text} /></h1>}
            {sub && <h2 className="rise mt-5 max-w-[640px] font-serif text-[1.5rem] italic leading-snug text-sand md:text-[2rem]" style={d(320)}>{sub.text}</h2>}
          </div>
          <div className="rise lg:pb-2" style={d(420)}>
            {text && <div className="lede line-clamp-4 max-w-[520px] text-white/85 md:line-clamp-none"><RichText value={text.body} /></div>}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-white">{settings.headerCta.label}</QuoteButton>
              <a href={telHref(settings.phoneE164)} className="btn btn-glass">{settings.phone}</a>
            </div>
          </div>
        </div>
        {facts.length > 0 && (
          <ul className="wrap rise grid border-t border-white/20 md:grid-cols-3" style={d(560)}>
            {facts.map((t, i) => (
              <li key={t} className={`flex items-center gap-4 py-4 text-[15.5px] font-medium text-white md:py-6 ${i ? "border-t border-white/15 md:border-l md:border-t-0 md:pl-8" : ""}`}>
                <span className="font-serif text-[1.05rem] italic text-sand">{String(i + 1).padStart(2, "0")}</span>
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Three plain facts in the home banner: the first lines of the roof page's "Why Choose" list (the live site's words). */
async function homeFacts(): Promise<string[]> {
  const roof = await getPage("/new-page");
  const why = roof?.sections.find((s) => s.atoms.some((a) => a._type === "hdg" && /^why choose/i.test(a.text)));
  const list = why?.atoms.find((a) => a._type === "list");
  return list && list._type === "list" ? list.items.slice(0, 3).map((i) => plainText(i.body as never)) : [];
}

type Card = { href: string; title: string; text: string; photo: ImgT | null };

/** One flash card per service in the menu: its menu name, its page's photo and its page's opening words. */
async function serviceCards(settings: SiteSettings): Promise<Card[]> {
  const group = settings.headerNav.find((n) => n.children?.length);
  const pages = await Promise.all((group?.children || []).map((c) => getPage(c.href)));
  return (group?.children || []).map((c, i) => {
    const p = pages[i];
    const rt = p?.sections[0]?.atoms.find((a) => a._type === "rt");
    return { href: c.href, title: c.label, text: rt && rt._type === "rt" ? plainText(rt.body as never) : "", photo: p?.heroImage || null };
  });
}

function Services({ label, cards }: { label: string; cards: Card[] }) {
  const n = String(cards.length).padStart(2, "0");
  return (
    <section className="section bg-tint">
      <div className="wrap">
        <h2 className="h2" data-reveal="">{label}</h2>
        <ol className="stack mt-12 lg:mt-16" style={{ "--n": cards.length } as React.CSSProperties}>
          {cards.map((c, i) => (
            <li key={c.href} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
              <FlashCard number={String(i + 1).padStart(2, "0")} total={n} title={c.title} body={c.text ? <p>{c.text}</p> : null} photo={c.photo} href={c.href} dark={i % 2 === 1} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Gallery({ images }: { images: ImgT[] }) {
  if (!images.length) return null;
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <GalleryGrid images={images} head={<h2 className="h2" data-reveal="">Gallery</h2>} />
      </div>
    </section>
  );
}
