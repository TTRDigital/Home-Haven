import Link from "next/link";
import type { Atom, FaqAtom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent } from "@/components/page/Accent";
import { GalleryGrid } from "@/components/page/GalleryGrid";
import { FlashCard, SectionView, Texts, delay, heading, is, layoutOf, two } from "@/components/page/Sections";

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
  const group = settings.headerNav.find((n) => n.children?.length);
  const servicePages = home || page.path === "/about" ? await Promise.all((group?.children || []).map((c) => getPage(c.href))) : [];
  const roof = home ? await getPage("/new-page") : undefined;
  const why = roof?.sections.find((s) => /^why choose/i.test(heading(s)?.text || ""));
  const facts = (why?.atoms.find(is("list"))?.items || []).slice(0, 3).map((it) => plainText(it.body as never));
  const faqPage = home ? await getPage("/faq-1") : undefined;
  const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  const view = (s: Section, i: number) =>
    layoutOf(s) === "cta" ? <Cta key={s._key} s={s} settings={settings} photo={photo} /> : <SectionView key={s._key} s={s} ctx={{ settings, photo, index: i }} />;
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;

  return (
    <div className="v2">
      <Hero lead={lead} image={photo} label={home ? settings.tagline || "" : label} settings={settings} facts={facts} />
      {group && <Strip items={group.children!.map((c) => c.label)} />}
      {sections.slice(0, cut).map(view)}
      {group && servicePages.length > 0 && (
        <Services label={group.label} cards={group.children!.map((c, i) => ({ href: v2href(c.href), title: c.label, photo: servicePages[i]?.heroImage || null, text: plainText((servicePages[i]?.sections[0]?.atoms.find(is("rt")) as TextAtom | undefined)?.body as never) }))} />
      )}
      {home && why && <SectionView s={why} ctx={{ settings, photo, index: 1 }} />}
      {home && (
        <section className="section bg-paper">
          <div className="wrap"><GalleryGrid images={galleryPhotos()} head={<h2 className="h2" data-reveal="">Gallery</h2>} /></div>
        </section>
      )}
      {home && faq && faqPage && <FaqTeaser faq={faq} title={plainHeading(faqPage)} />}
      {sections.slice(cut).map((x, i) => view(x, cut + i))}
    </div>
  );
}

const plainHeading = (p: Page) => p.sections.flatMap((s) => s.atoms).find(is("hdg"))?.text || p.title;

/** Banner: the photo edge to edge, everything centred on it, and on the home page three facts on a glass bar at its foot. */
function Hero({ lead, image, label, settings, facts }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; facts: string[] }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <Img image={image} fill priority sizes="100vw" className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(16,24,34,.62) 0%, rgba(16,24,34,.5) 45%, rgba(16,24,34,.78) 100%)" }} />
      <div className={`wrap flex flex-col items-center pt-36 text-center lg:pt-44 ${facts.length ? "min-h-[92svh] pb-10" : "pb-20 lg:pb-28"}`}>
        <div className="my-auto flex flex-col items-center">
          {label && <p className="chip rise" style={delay(100)}>{label}</p>}
          {h1 && <h1 className="h1 rise mt-7 max-w-[1000px] !text-[clamp(2.9rem,7.4vw,6.6rem)] !leading-[1.02]" style={delay(200)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-6 max-w-[680px] font-serif text-[1.35rem] leading-snug text-white md:text-[1.7rem]" style={delay(300)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-6 line-clamp-4 max-w-[640px] md:line-clamp-none" style={delay(380)}><RichText value={text.body} /></div>}
          <div className="rise mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row" style={delay(460)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-copper">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
        </div>
        {facts.length > 0 && (
          <ul className="rise mt-12 grid w-full max-w-[1080px] rounded-[24px] border border-white/15 bg-white/10 text-left backdrop-blur-md sm:grid-cols-3" style={delay(600)}>
            {facts.map((f, i) => (
              <li key={i} className="flex items-center gap-4 border-white/15 px-6 py-4 max-sm:border-t max-sm:first:border-t-0 sm:border-l sm:py-6 sm:first:border-l-0">
                <span className="font-serif text-[1.5rem] italic text-sand">{two(i + 1)}</span>
                <span className="text-[15px] font-medium leading-snug text-white">{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Moving strip of the services, named as in the menu. */
function Strip({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <li key={i} className="flex items-center gap-8 pr-8 text-[15px] font-bold uppercase tracking-[0.18em] text-night"><span>{t}</span><span className="h-1.5 w-1.5 rounded-full bg-night/50" /></li>
      ))}
    </ul>
  );
  return <div className="overflow-hidden bg-sand py-4"><div className="marquee">{row(false)}{row(true)}</div></div>;
}

type Card = { href: string; title: string; text: string; photo: ImgT | null };

/** The services as the same stacking flash cards as the main version. */
function Services({ label, cards }: { label: string; cards: Card[] }) {
  return (
    <section className="section bg-tint">
      <div className="wrap">
        <h2 className="h2" data-reveal="">{label}</h2>
        <ol className="stack mt-12 lg:mt-16" style={{ "--n": cards.length } as React.CSSProperties}>
          {cards.map((c, i) => (
            <li key={c.href} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
              <FlashCard number={two(i + 1)} total={two(cards.length)} title={c.title} body={c.text ? <p>{c.text}</p> : null} photo={c.photo} href={c.href} dark={i % 2 === 1} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A few questions from the FAQ page, with a link to the rest (the FAQ page's own words). */
function FaqTeaser({ faq, title }: { faq: FaqAtom; title: string }) {
  return (
    <section className="section bg-tint">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 className="h2" data-reveal=""><Accent text={title} /></h2>
          <Link href={v2href("/faq-1")} className="btn group mt-9">FAQ<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <div className="grid gap-3">
          {faq.items.slice(0, 4).map((it, i) => (
            <details key={it._key} className="group rounded-[18px] bg-white px-6 md:px-8" open={i === 0} data-reveal="" style={delay(i * 60)}>
              <summary className="flex items-center justify-between gap-6 py-6">
                <h3 className="text-[1.15rem] font-bold text-ink md:text-[1.3rem]">{it.question}</h3>
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tint text-ink transition-all duration-300 group-open:rotate-45 group-open:bg-sand"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6h10M6 1v10" /></svg></span>
              </summary>
              <div className="pb-7 pr-10"><RichText value={it.answer} /></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta({ s, settings, photo }: { s: Section; settings: SiteSettings; photo: ImgT | null }) {
  const h = heading(s);
  const form = settings.forms[0];
  return (
    <section id="form" className="on-dark relative isolate overflow-hidden bg-night">
      {photo && <Img image={{ ...photo, alt: "" }} fill sizes="100vw" className="-z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/88" />
      <div className="wrap section grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div>
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          <Texts atoms={s.atoms} settings={settings} className="lede mt-6 max-w-[32rem]" />
          <a href={telHref(settings.phoneE164)} className="mt-9 inline-flex items-center gap-4" data-reveal="">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sand text-night"><Icon name="phone" className="h-5 w-5" /></span>
            <span className="text-[2rem] font-bold tracking-[-0.03em] text-white md:text-[2.4rem]">{settings.phone}</span>
          </a>
        </div>
        {form && <div className="rounded-[28px] bg-white p-6 text-body sm:p-10" data-reveal=""><LeadForm form={form} phone={settings.phone} /></div>}
      </div>
    </section>
  );
}
