import Link from "next/link";
import type { Atom, BoxAtom, FaqAtom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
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
import { SectionView, Texts, delay, heading, is, layoutOf, split, two } from "@/components/page/Sections";

/**
 * Second version of every page (under /v2): the same live words and the same layout engine as
 * the main site, in a bolder design with more on each screen: a banner with the quote form in it,
 * a moving strip of services, a photo grid of services, a step timeline, numbered reasons and a
 * few questions from the FAQ page on the home page.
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
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others];
  const photo = page.heroImage || pagePhoto();
  const group = settings.headerNav.find((n) => n.children?.length);
  const servicePages = home || page.path === "/about" ? await Promise.all((group?.children || []).map((c) => getPage(c.href))) : [];
  const roof = home ? await getPage("/new-page") : undefined;
  const why = roof?.sections.find((s) => /^why choose/i.test(heading(s)?.text || ""));
  const faqPage = home ? await getPage("/faq-1") : undefined;
  const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
  const closing = sections.findIndex((s) => layoutOf(s) === "cta");
  const cut = closing < 0 ? sections.length : closing;
  let lists = 0;
  const view = (s: Section) => {
    const l = layoutOf(s);
    const ctx = { settings, photo, index: 0 };
    if (l === "cta") return <Cta key={s._key} s={s} settings={settings} photo={photo} />;
    if (l === "process") return <Timeline key={s._key} s={s} settings={settings} />;
    if (l === "why") return <Why key={s._key} s={s} settings={settings} />;
    if (l === "points") return <Points key={s._key} s={s} settings={settings} photo={lists++ === 0 ? photo : null} flip={lists % 2 === 0} />;
    if (l === "split") return <About key={s._key} s={s} settings={settings} />;
    if (l === "story") return <Story key={s._key} s={s} settings={settings} />;
    return <SectionView key={s._key} s={s} ctx={ctx} />;
  };
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;

  return (
    <div className="v2">
      <Hero lead={lead} image={photo} label={home ? settings.tagline || "" : label} settings={settings} home={home} />
      {group && <Strip items={group.children!.map((c) => c.label)} />}
      {sections.slice(0, cut).map(view)}
      {group && servicePages.length > 0 && (
        <Bento label={group.label} cards={group.children!.map((c, i) => ({ href: v2href(c.href), title: c.label, photo: servicePages[i]?.heroImage || null, text: plainText((servicePages[i]?.sections[0]?.atoms.find(is("rt")) as TextAtom | undefined)?.body as never) }))} />
      )}
      {home && why && <Why s={why} settings={settings} />}
      {home && (
        <section className="section bg-paper">
          <div className="wrap"><GalleryGrid images={galleryPhotos()} head={<h2 className="h2" data-reveal="">Gallery</h2>} /></div>
        </section>
      )}
      {home && faq && faqPage && <FaqTeaser faq={faq} title={plainHeading(faqPage)} />}
      {sections.slice(cut).map(view)}
    </div>
  );
}

const plainHeading = (p: Page) => p.sections.flatMap((s) => s.atoms).find(is("hdg"))?.text || p.title;

/** Banner: the photo edge to edge under a navy wash, the headline on the left and the quote form on the right. */
function Hero({ lead, image, label, settings, home }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; home: boolean }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const form = settings.forms[0];
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <Img image={image} fill priority sizes="100vw" className="hero-zoom -z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "linear-gradient(100deg, rgba(16,24,34,.94) 0%, rgba(16,24,34,.82) 38%, rgba(16,24,34,.45) 70%, rgba(16,24,34,.35) 100%)" }} />
      <div className="wrap grid items-center gap-10 pb-14 pt-36 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:pb-20 lg:pt-40">
        <div>
          {label && <p className="chip rise" style={delay(100)}>{label}</p>}
          {h1 && <h1 className="h1 rise mt-6" style={delay(200)}><Accent text={h1.text} /></h1>}
          {sub && <h2 className="rise mt-5 max-w-[620px] text-[1.3rem] font-semibold leading-snug text-white md:text-[1.6rem]" style={delay(300)}>{sub.text}</h2>}
          {text && <div className="lede rise mt-5 line-clamp-4 max-w-[560px] md:line-clamp-none" style={delay(380)}><RichText value={text.body} /></div>}
          <div className="rise mt-8 flex flex-col gap-3 sm:flex-row" style={delay(460)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-copper lg:hidden">{settings.headerCta.label}</QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
            {!home && <Link href={V2} className="btn btn-glass hidden lg:inline-flex">Home</Link>}
          </div>
        </div>
        {form && (
          <div className="rise hidden rounded-[22px] bg-white p-8 text-body shadow-[0_50px_100px_-40px_rgb(0_0_0/0.7)] lg:block" style={delay(520)}>
            <p className="h3 mb-6 !text-[1.7rem] !text-ink">{settings.popupHeading}</p>
            <LeadForm form={form} phone={settings.phone} />
          </div>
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

function Story({ s, settings }: { s: Section; settings: SiteSettings }) {
  const h = heading(s);
  return (
    <section className="section bg-paper">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>{h ? <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2> : <span className="block h-1.5 w-20 rounded-full bg-sand" aria-hidden="true" />}</div>
        <Texts atoms={s.atoms} settings={settings} className="lede text-[1.2rem] text-ink" />
      </div>
    </section>
  );
}

function About({ s, settings }: { s: Section; settings: SiteSettings }) {
  const h = heading(s);
  const img = s.atoms.find(is("img"));
  const btn = s.atoms.find(is("btn"));
  return (
    <section className="section bg-paper">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {img && (
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-tint" data-unveil=""><Img image={img.image} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" /></div>
            <a href={telHref(settings.phoneE164)} className="on-dark absolute -bottom-6 right-4 flex items-center gap-4 rounded-[18px] bg-night px-6 py-5 shadow-xl md:right-[-28px]" data-reveal="">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sand text-night"><Icon name="phone" className="h-5 w-5" /></span>
              <span className="text-[1.35rem] font-bold text-white">{settings.phone}</span>
            </a>
          </div>
        )}
        <div>
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          <div className="lede mt-7 grid gap-5" data-reveal="">{s.atoms.filter(is("rt")).map((t) => <RichText key={t._key} value={t.body} />)}</div>
          {btn && <Link href={v2href(btn.href || "/")} className="btn group mt-9">{btn.label}<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>}
        </div>
      </div>
    </section>
  );
}

type Card = { href: string; title: string; text: string; photo: ImgT | null };

/** The services as a photo grid: two large tiles and three smaller ones, the words rising on hover. */
function Bento({ label, cards }: { label: string; cards: Card[] }) {
  return (
    <section className="section bg-tint">
      <div className="wrap">
        <h2 className="h2" data-reveal="">{label}</h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-6 md:gap-5">
          {cards.map((c, i) => (
            <li key={c.href} className={i < 2 ? "md:col-span-3" : "md:col-span-2"} data-reveal="" style={delay((i % 3) * 80)}>
              <Link href={c.href} className={`on-dark group relative isolate flex flex-col justify-end overflow-hidden rounded-[22px] bg-night p-7 md:p-9 ${i < 2 ? "min-h-[360px] md:min-h-[460px]" : "min-h-[320px] md:min-h-[380px]"}`}>
                {c.photo && <Img image={c.photo} fill sizes="(min-width: 768px) 50vw, 100vw" className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]" />}
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/55 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
                <span className="absolute left-7 top-7 text-[13px] font-bold tracking-[0.18em] text-sand md:left-9 md:top-9">{two(i + 1)}</span>
                <span className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-full bg-white text-night transition-transform duration-500 group-hover:rotate-[-45deg] group-hover:bg-sand"><Icon name="arrow" className="h-4 w-4" /></span>
                <h3 className="h3 !text-[1.8rem] md:!text-[2.2rem]">{c.title}</h3>
                {c.text && <p className="mt-3 line-clamp-2 max-w-[30rem] text-[15.5px] md:max-h-0 md:opacity-0 md:transition-all md:duration-500 md:group-hover:max-h-24 md:group-hover:opacity-100">{c.text}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A list with its picture beside it (first list of a page) or as a three-across grid of numbered cards. */
function Points({ s, settings, photo, flip }: { s: Section; settings: SiteSettings; photo: ImgT | null; flip: boolean }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  const items = list?.items || [];
  if (photo)
    return (
      <section className="section bg-tint">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] lg:aspect-[4/5]" data-unveil=""><Img image={photo} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" /></div>
          <div>
            {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
            <Texts atoms={before} settings={settings} className="lede mt-6" />
            <ul className="mt-8 grid gap-3">
              {items.map((it, i) => (
                <li key={it._key} className="flex items-center gap-4 rounded-[14px] bg-white px-5 py-4 font-semibold text-ink shadow-[0_10px_30px_-24px_rgb(16_24_34/0.6)]" data-reveal="" style={delay(i * 50)}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand text-night"><Icon name="check" className="h-4 w-4" strokeWidth={2.4} /></span>
                  <RichText value={it.body} plain />
                </li>
              ))}
            </ul>
            <Texts atoms={after} settings={settings} className="mt-7" />
          </div>
        </div>
      </section>
    );
  return (
    <section className={`section ${flip ? "bg-tint" : "bg-paper"}`}>
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-20">
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          <Texts atoms={before} settings={settings} className="lede" />
        </div>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {items.map((it, i) => (
            <li key={it._key} className={`group rounded-[22px] border border-rule p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-transparent hover:bg-night hover:shadow-2xl md:p-9 ${flip ? "bg-white" : "bg-tint"}`} data-reveal="" style={delay((i % 3) * 80)}>
              <span className="text-[2.6rem] font-bold leading-none tracking-[-0.04em] text-sand">{two(i + 1)}</span>
              <div className="mt-6 text-[1.25rem] font-semibold leading-snug text-ink transition-colors duration-500 group-hover:text-white"><RichText value={it.body} plain /></div>
            </li>
          ))}
        </ol>
        <Texts atoms={after} settings={settings} className="mt-10 max-w-[46rem]" />
      </div>
    </section>
  );
}

/** Process steps as a timeline: four numbered columns joined by a line. */
function Timeline({ s, settings }: { s: Section; settings: SiteSettings }) {
  const h = heading(s);
  const boxes = s.atoms.filter(is("box")) as BoxAtom[];
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-20">
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          <Texts atoms={s.atoms.filter((a) => a._type !== "box")} settings={settings} className="lede" />
        </div>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
          <span aria-hidden="true" className="absolute left-0 right-0 top-7 hidden h-px bg-white/20 lg:block" />
          {boxes.map((b, i) => (
            <li key={b._key} className="relative" data-reveal="" style={delay(i * 110)}>
              <span className="relative grid h-14 w-14 place-items-center rounded-full bg-sand text-[1.05rem] font-bold text-night ring-8 ring-night">{two(i + 1)}</span>
              <h3 className="h3 mt-7 !text-[1.5rem]">{b.title}</h3>
              <div className="mt-3">{b.body ? <RichText value={b.body} /> : <p>{b.text}</p>}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Why({ s, settings }: { s: Section; settings: SiteSettings }) {
  const h = heading(s);
  const { before, list, after } = split(s);
  return (
    <section className="section bg-paper">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[140px] lg:self-start">
          {h && <h2 className="h2" data-reveal=""><Accent text={h.text} /></h2>}
          <Texts atoms={[...before, ...after]} settings={settings} className="lede mt-6" />
          <QuoteButton formKey={settings.headerCta.formKey} className="btn btn-copper mt-9">{settings.headerCta.label}</QuoteButton>
        </div>
        <ul className="border-t-2 border-ink">
          {(list?.items || []).map((it, i) => (
            <li key={it._key} className="group flex items-center gap-6 border-b border-rule py-7 transition-[padding] duration-500 hover:pl-4" data-reveal="" style={delay(i * 60)}>
              <span className="w-12 text-[1.6rem] font-bold tracking-[-0.04em] text-sand">{two(i + 1)}</span>
              <div className="flex-1 text-[1.3rem] font-semibold leading-snug text-ink md:text-[1.6rem]"><RichText value={it.body} plain /></div>
              <Icon name="check" className="h-6 w-6 text-ink opacity-30 transition-opacity group-hover:opacity-100" strokeWidth={2.2} />
            </li>
          ))}
        </ul>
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
        {form && <div className="rounded-[22px] bg-white p-6 text-body sm:p-10" data-reveal=""><LeadForm form={form} phone={settings.phone} /></div>}
      </div>
    </section>
  );
}
