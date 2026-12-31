import Link from "next/link";
import type { Atom, FaqAtom, HeadingAtom, Img as ImgT, ListAtom, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { galleryPhotos, pagePhoto } from "@/lib/photos";
import { hoursText, plainText, telHref } from "@/lib/site";
import { GAF } from "@/content/updates";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { LeadForm } from "@/components/forms/LeadForm";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { delay, is, layoutOf, two } from "@/components/page/Sections";
import { homeWhy, serviceCards, type Card } from "@/components/page/PageView";
import { plainHeading } from "@/components/v2/V2PageView";
import { BeforeAfter, type Pair } from "@/components/v4/BeforeAfter";
import { FaqRows, V5Certified, V5Section } from "@/components/v5/V5Sections";

/**
 * Sixth version of every page (under /v6), laid out after the Pineda's Roofing site the client's
 * team likes: light pages with near-black bands, tall condensed capital headings, a small centred
 * label line over each heading, and everything in tidy card grids. The words and photos are Home
 * Haven's own; nothing is taken from the reference site.
 */
export const V6 = "/v6";
export const v6href = (href: string) => (href.startsWith("/") ? `${V6}${href === "/" ? "" : href}` : href);

const Tick = ({ className = "" }: { className?: string }) => <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-onaccent ${className}`}><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>;
/** Section heading: a short red line, then the heading in capitals. Centred unless told otherwise. */
function Head({ title, text, left, dark }: { title: string; text?: React.ReactNode; left?: boolean; dark?: boolean }) {
  return (
    <div className={left ? "" : "mx-auto max-w-[780px] text-center"}>
      <span aria-hidden="true" className={`block h-[3px] w-10 bg-accent ${left ? "" : "mx-auto"}`} />
      <h2 className="h2 mt-5" data-reveal="">{title}</h2>
      {text && <div className={`lede mt-4 ${dark ? "text-white/75" : ""}`} data-reveal="" style={delay(80)}>{text}</div>}
    </div>
  );
}

export async function V6PageView({ page, settings }: { page: Page; settings: SiteSettings }) {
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
  const inV6 = (a: Atom): Atom => (a._type === "btn" && a.href ? { ...a, href: v6href(a.href) } : a);
  const sections: Section[] = [...(rest.length ? [{ _key: `${first._key}-rest`, atoms: rest }] : []), ...others].map((x) => ({ ...x, atoms: x.atoms.map(inV6) }));
  const photo = page.heroImage || pagePhoto();
  const services = await serviceCards(settings, v6href);
  const label = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label || page.title;
  const badge = (settings.highlights || []).find((t) => /gaf/i.test(t));
  const roofing = /^\/(new-page$|roof-repairs$|roofing-)/.test(page.path);
  const here = v6href(page.path);
  const cta = sections.find((s) => layoutOf(s) === "cta");

  if (home) {
    const about = sections.find((s) => layoutOf(s) === "split");
    const why = await homeWhy();
    const roof = await getPage("/new-page");
    const process = roof?.sections.find((x) => layoutOf(x) === "process");
    const faqPage = await getPage("/faq-1");
    const faq = faqPage?.sections.flatMap((s) => s.atoms).find(is("faq"));
    return (
      <div className="v6">
        <Hero lead={lead} image={photo} label={settings.areaServed.join(" · ")} settings={settings} home />
        <Band items={(settings.highlights || []).filter((t) => !/gaf|bbb/i.test(t))} why={why} />
        {about && <About s={about} why={why} settings={settings} />}
        <Services label={services.label} cards={services.cards} />
        <OfferBands items={settings.offers || []} settings={settings} />
        <Feature cards={services.cards.filter((c) => /roof/i.test(c.title)).slice(0, 2)} more={about?.atoms.find(is("btn"))?.label} />
        {why && <Why s={why} />}
        {process && <Steps s={process} />}
        <Work settings={settings} />
        <Reviews settings={settings} />
        <Area settings={settings} />
        {faq && faqPage && <Faq faq={faq} title={plainHeading(faqPage)} href={v6href("/faq-1")} settings={settings} />}
        {cta && <Request s={cta} settings={settings} />}
      </div>
    );
  }

  const cut = sections.findIndex((s) => layoutOf(s) === "cta");
  const body = cut < 0 ? sections : sections.slice(0, cut);
  let lists = 0;
  return (
    <div className="v6">
      <Hero lead={lead} image={photo} label={label} settings={settings} />
      <Band items={settings.highlights || []} />
      {page.path === "/about" && <Services label={services.label} cards={services.cards} />}
      {body.map((s) => <V5Section key={s._key} s={s} ctx={{ settings, photo, index: layoutOf(s) === "points" ? lists++ : 0 }} />)}
      {badge && roofing && <V5Certified title={badge} text={GAF} settings={settings} />}
      {page.path === "/contact-5" && <Area settings={settings} />}
      {page.path !== "/about" && <More label={services.label} cards={services.cards.filter((c) => c.href !== here)} />}
      {cta && <Request s={cta} settings={settings} />}
    </div>
  );
}

/** Banner: the page's photo, darkened, with the words on the left; on the home page, the ratings and credentials as tiles under the buttons. */
function Hero({ lead, image, label, settings, home }: { lead: Atom[]; image: ImgT | null; label: string; settings: SiteSettings; home?: boolean }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const tiles = [
    ...(settings.trust || []).map((t) => ({ big: (t.line.match(/[\d.]+/) || [""])[0], small: t.strong, href: t.href })),
    ...(settings.highlights || []).filter((t) => /gaf|bbb/i.test(t)).map((t) => ({ big: t.split(" ")[0], small: t, href: undefined as string | undefined })),
  ];
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night">
      {image && <Img image={image} fill priority sizes="(max-width: 767px) 60vw, 100vw" className="-z-20 object-cover" />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night/95 via-night/80 to-night/45" />
      <div className={`wrap ${home ? "py-14 lg:py-24" : "py-12 lg:py-20"}`}>
        <div className="max-w-[640px]">
          <p className="rise flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-sand" style={delay(60)}><span aria-hidden="true" className="h-[2px] w-8 bg-accent" />{label}</p>
          {h1 && <h1 className={`h1 rise mt-5 ${home ? "!text-[clamp(2.8rem,6vw,5rem)]" : "!text-[clamp(2.4rem,4.6vw,4rem)]"}`} style={delay(140)}>{h1.text}</h1>}
          {sub && <p className="rise mt-4 text-[1.15rem] font-semibold leading-snug text-white lg:text-[1.3rem]" style={delay(200)}>{sub.text}</p>}
          {text && <div className="lede rise mt-5 max-w-[560px]" style={delay(240)}><RichText value={text.body} /></div>}
          <div className="rise mt-7 grid gap-3 sm:flex" style={delay(300)}>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn group">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></QuoteButton>
            <a href={telHref(settings.phoneE164)} className="btn btn-glass"><Icon name="phone" className="h-4 w-4" />{settings.phone}</a>
          </div>
          {home && tiles.length > 0 && (
            <ul className="rise mt-8 grid max-w-[560px] grid-cols-3 gap-2.5" style={delay(380)}>
              {tiles.map((t) => (
                <li key={t.small} className="rounded-[8px] border border-white/15 bg-white/[0.06] px-3 py-3 backdrop-blur lg:px-4 lg:py-4">
                  <p className="font-serif text-[1.35rem] font-semibold leading-none text-white lg:text-[1.6rem]">{t.big}</p>
                  <p className="mt-1.5 text-[11.5px] font-semibold leading-tight text-white/80 lg:text-[12.5px]">{t.href ? <a href={t.href} target="_blank" rel="noopener noreferrer" className="underline decoration-accent underline-offset-2">{t.small}</a> : t.small}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/** The dark band of short facts under the banner, each as a large word over a small label. On the home page the years of experience (from the "Why choose" list) leads. */
function Band({ items, why }: { items: string[]; why?: Section }) {
  const years = why ? (why.atoms.find(is("list")) as ListAtom | undefined)?.items.map((it) => plainText(it.body as never)).find((t) => /\d+\+?\s*years/i.test(t)) : undefined;
  const all = [...(years ? [years] : []), ...items].slice(0, 4);
  if (!all.length) return null;
  return (
    <div className="on-dark border-t border-white/10 bg-night">
      <ul className={`wrap grid grid-cols-2 !px-0 md:!px-10 ${all.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {all.map((t, i) => {
          const [big, ...rest] = t.split(" ");
          return (
            <li key={t} className={`border-white/10 px-4 py-5 text-center lg:border-l lg:py-7 lg:last:border-r ${i % 2 ? "max-lg:border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${all.length % 2 && i === all.length - 1 ? "max-lg:col-span-2" : ""}`}>
              <p className="font-serif text-[1.7rem] font-semibold leading-none text-sand lg:text-[2.2rem]">{big}</p>
              <p className="mt-2 text-[10.5px] font-bold uppercase leading-tight tracking-[0.16em] text-white/70 lg:text-[11px]">{rest.join(" ")}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** About: the picture on the left; the heading, the words and four ticked tiles on the right. */
function About({ s, why, settings }: { s: Section; why?: Section; settings: SiteSettings }) {
  const h = s.atoms.find(is("hdg"));
  const img = s.atoms.find(is("img"));
  const btn = s.atoms.find(is("btn"));
  const points = ((why?.atoms.find(is("list")) as ListAtom | undefined)?.items || []).slice(0, 4);
  return (
    <section className="section bg-white">
      <div className="wrap grid items-center gap-9 lg:grid-cols-12 lg:gap-16">
        {img && <div className="lg:col-span-5"><div className="overflow-hidden rounded-[10px] border border-rule bg-white p-2 shadow-[0_30px_60px_-40px_rgb(15_17_21/0.5)]" data-reveal=""><Img image={img.image} sizes="(min-width: 1024px) 480px, 60vw" className="h-auto max-h-[500px] w-full rounded-[6px] object-cover" /></div></div>}
        <div className={img ? "lg:col-span-7" : "lg:col-span-12"}>
          {h && <Head title={h.text} left />}
          <div className="lede mt-5 grid gap-4">{s.atoms.filter(is("rt")).map((t) => <RichText key={t._key} value={t.body} />)}</div>
          {points.length > 0 && (
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {points.map((it) => <li key={it._key} className="flex items-center gap-3 rounded-[8px] border border-rule bg-paper px-4 py-3.5 text-[14.5px] font-semibold leading-snug text-ink"><Tick /><RichText value={it.body} plain /></li>)}
            </ul>
          )}
          {btn && (btn.href ? <Link href={btn.href} className="btn btn-dark group mt-7">{btn.label}<Icon name="arrow" className="h-4 w-4" /></Link> : <QuoteButton formKey={settings.headerCta.formKey} className="btn mt-7">{btn.label}</QuoteButton>)}
        </div>
      </div>
    </section>
  );
}

const ICONS: [RegExp, string][] = [[/repair/i, "repair"], [/roof/i, "chimney"], [/siding/i, "wall"], [/window/i, "design"], [/gutter/i, "ruler"], [/deck/i, "deck"], [/bath|shower/i, "pool"], [/kitchen/i, "kitchen"]];
const iconFor = (title: string) => (ICONS.find(([re]) => re.test(title)) || [null, "hammer"])[1];

/** Every service as a card: icon, arrow, name and opening words. */
function Services({ label, cards }: { label: string; cards: Card[] }) {
  if (!cards.length) return null;
  return (
    <section className="section bg-white">
      <div className="wrap">
        <Head title={label} />
        <ul className="mt-9 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-3 lg:gap-4">
          {cards.map((c, i) => (
            <li key={c.href} data-reveal="" style={delay((i % 3) * 60)}>
              <Link href={c.href} className="group flex h-full flex-col rounded-[10px] border border-rule bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_24px_40px_-30px_rgb(15_17_21/0.5)] lg:p-7">
                <span className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-night text-white transition-colors duration-300 group-hover:bg-accent"><Icon name={iconFor(c.title)} className="h-5 w-5" /></span>
                  <Icon name="arrow" className="h-4 w-4 text-soft transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent" />
                </span>
                <span className="mt-5 text-[1rem] font-bold leading-tight text-ink lg:text-[1.15rem]">{c.title}</span>
                {c.text && <span className="mt-2 line-clamp-3 text-[13.5px] leading-[1.6] text-body lg:text-[14.5px]">{c.text}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The offers as dark bands: the offer's name, its words large, and the quote button on the right. */
function OfferBands({ items, settings }: { items: { title: string; text: string }[]; settings: SiteSettings }) {
  if (!items.length) return null;
  return (
    <section className="on-dark bg-night" style={{ backgroundImage: "radial-gradient(ellipse at 100% 50%, color-mix(in srgb, var(--color-accent) 38%, transparent), transparent 55%)" }}>
      <ul className="wrap divide-y divide-white/10">
        {items.map((o) => (
          <li key={o.title} className="flex flex-col gap-5 py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-12">
            <div>
              <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-sand"><span aria-hidden="true" className="h-[2px] w-8 bg-accent" />{o.title}</p>
              <p className="mt-3 max-w-[46rem] font-serif text-[1.6rem] font-semibold uppercase leading-[1.1] text-white lg:text-[2.2rem]">{o.text}</p>
            </div>
            <QuoteButton formKey={settings.headerCta.formKey} className="btn shrink-0 self-start lg:self-auto">{settings.headerCta.label}<Icon name="arrow" className="h-4 w-4" /></QuoteButton>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The two roofing services as large photo cards. */
function Feature({ cards, more }: { cards: Card[]; more?: string }) {
  if (cards.length < 2) return null;
  return (
    <section className="section bg-paper">
      <ul className="wrap grid gap-3 lg:grid-cols-2 lg:gap-4">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[10px] bg-night p-6 lg:min-h-[400px] lg:p-9">
              {c.photo && <Img image={{ ...c.photo, alt: "" }} fill sizes="(min-width: 1024px) 620px, 60vw" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />}
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/10" />
              <span aria-hidden="true" className="block h-[3px] w-10 bg-accent" />
              <span className="mt-4 font-serif text-[1.9rem] font-semibold uppercase leading-none tracking-[0.01em] text-white lg:text-[2.5rem]">{c.title}</span>
              {c.text && <span className="mt-3 line-clamp-3 max-w-[30rem] text-[14.5px] leading-[1.65] text-white/80">{c.text}</span>}
              {more && <span className="mt-5 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-sand">{more}<Icon name="arrow" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" /></span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Why choose": every reason as a card on a dark band. */
function Why({ s }: { s: Section }) {
  const h = s.atoms.find(is("hdg"));
  const list = s.atoms.find(is("list")) as ListAtom | undefined;
  const texts = s.atoms.filter(is("rt"));
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        {h && <Head title={h.text} text={texts[0] && <RichText value={texts[0].body} />} dark />}
        <ul className="mt-9 grid grid-cols-2 gap-3 lg:mt-12 lg:grid-cols-4 lg:gap-4">
          {(list?.items || []).map((it, i) => (
            <li key={it._key} className="rounded-[10px] border border-white/12 bg-coal p-4 lg:p-6" data-reveal="" style={delay((i % 4) * 60)}>
              <Tick className="!h-9 !w-9 !rounded-[8px]" />
              <div className="mt-4 text-[15px] font-semibold leading-snug text-white"><RichText value={it.body} plain /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The process as numbered cards. */
function Steps({ s }: { s: Section }) {
  const h = s.atoms.find(is("hdg"));
  const intro = s.atoms.find(is("rt"));
  const boxes = s.atoms.filter(is("box"));
  return (
    <section className="section bg-white">
      <div className="wrap">
        {h && <Head title={h.text} text={intro && <RichText value={intro.body} />} />}
        <ol className={`mt-9 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:gap-4 ${boxes.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {boxes.map((b, i) => (
            <li key={b._key} className="rounded-[10px] border border-rule bg-white p-5 lg:p-7" data-reveal="" style={delay(i * 70)}>
              <span className="font-serif text-[2.2rem] font-semibold leading-none text-accent lg:text-[2.6rem]" aria-hidden="true">{two(i + 1)}</span>
              <h3 className="mt-4 text-[1.02rem] font-bold leading-snug text-ink">{b.title}</h3>
              <div className="mt-2 text-[14.5px] leading-[1.65] text-body">{b.body ? <RichText value={b.body} /> : b.text ? <p>{b.text}</p> : null}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Before and after. Until the client sends real pairs, stand-in photos with a greyed copy as "before". */
function Work({ settings }: { settings: SiteSettings }) {
  const real: Pair[] = settings.beforeAfter || [];
  const pairs: Pair[] = real.length ? real : galleryPhotos().slice(0, 3).map((im) => ({ before: { ...im, alt: "" }, after: im, placeholder: true }));
  if (!pairs.length) return null;
  return (
    <section className="section on-dark bg-coal">
      <div className="wrap"><Head title="Before and After" dark /><BeforeAfter pairs={pairs} /></div>
    </section>
  );
}

const REVIEW_SLOTS = [0, 1, 2, 3].map(() => ({ name: "Customer name", text: "A real customer review goes here, word for word.", source: "Google" }));
const Stars = () => <span aria-hidden="true" className="flex gap-0.5 text-accent">{[0, 1, 2, 3, 4].map((k) => <svg key={k} viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" /></svg>)}</span>;

/** Reviews on a dark band, with the Google rating beside the heading and a link to the profile. */
function Reviews({ settings }: { settings: SiteSettings }) {
  const real = settings.reviews || [];
  const reviews = real.length ? real : REVIEW_SLOTS;
  const g = (settings.trust || [])[0];
  const score = g ? (g.line.match(/[\d.]+/) || [""])[0] : "";
  return (
    <section className="section on-dark bg-night">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Head title="Reviews" left dark />
          {g && score && (
            <a href={g.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 self-start rounded-[10px] border border-white/15 bg-coal px-5 py-4 lg:self-auto">
              <span className="font-serif text-[2.4rem] font-semibold leading-none text-white">{score}</span>
              <span><Stars /><span className="mt-1.5 block text-[12.5px] font-semibold text-white/80">{g.strong}</span></span>
            </a>
          )}
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-10 lg:gap-4">
          {reviews.map((r, i) => (
            <li key={i} className={`flex flex-col justify-between gap-6 rounded-[10px] bg-coal p-5 lg:p-7 ${real.length ? "border border-white/12" : "border-2 border-dashed border-white/20"}`}>
              <div><Stars /><p className={`mt-4 text-[15px] leading-[1.7] ${real.length ? "text-white/90" : "italic text-white/50"}`}>{r.text}</p></div>
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-sand">{r.name}{r.source && <span className="ml-2 font-normal normal-case tracking-normal text-white/60">{r.source}</span>}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The area served, with every town page as a link. */
function Area({ settings }: { settings: SiteSettings }) {
  if (!settings.towns?.length) return null;
  return (
    <section className="section bg-paper">
      <div className="wrap">
        <Head title={settings.areaServed.join(" · ")} />
        <ul className="mx-auto mt-9 grid max-w-[980px] grid-cols-2 gap-2.5 sm:grid-cols-3 lg:mt-12 lg:grid-cols-5">
          {settings.towns.map((t) => (
            <li key={t.href}><Link href={t.href} className="group flex items-center justify-between gap-2 rounded-[8px] border border-rule bg-white px-4 py-3.5 text-[14.5px] font-semibold text-ink transition-colors duration-300 hover:border-accent hover:text-accent">{t.label}<Icon name="arrow" className="h-3.5 w-3.5 text-soft transition-all group-hover:translate-x-0.5 group-hover:text-accent" /></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ faq, title, href, settings }: { faq: FaqAtom; title: string; href: string; settings: SiteSettings }) {
  return (
    <section className="section bg-white">
      <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Head title={title} left />
          <a href={telHref(settings.phoneE164)} className="mt-5 flex items-center gap-3 text-[1.1rem] font-bold text-ink"><Icon name="phone" className="h-4 w-4 text-accent" />{settings.phone}</a>
          <Link href={href} className="btn btn-dark group mt-6">FAQ<Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        <div className="lg:col-span-8"><FaqRows faq={faq} limit={6} /></div>
      </div>
    </section>
  );
}

/** The closing block: a dark card with every way to reach the company, beside the form in a white card. */
function Request({ s, settings }: { s: Section; settings: SiteSettings }) {
  const h = s.atoms.find(is("hdg"));
  const texts = s.atoms.filter(is("rt"));
  const form = settings.forms.find((f) => f.formKey === s.atoms.find(is("form"))?.formKey) || settings.forms[0];
  const row = "flex items-start gap-3.5 text-[15px] leading-snug text-white/85";
  const ico = "grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-white/10 text-white";
  return (
    <section id="form" className="section bg-paper">
      <div className="wrap grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-5">
        <div className="on-dark rounded-[10px] bg-night p-6 lg:p-10">
          <span aria-hidden="true" className="block h-[3px] w-10 bg-accent" />
          {h && <h2 className="h2 mt-5 !text-[clamp(1.9rem,3vw,2.6rem)]">{h.text}</h2>}
          <div className="mt-4 grid gap-3 text-[15px] leading-[1.7] text-white/75">{texts.map((t) => <RichText key={t._key} value={t.body} />)}</div>
          <ul className="mt-7 grid gap-3.5">
            <li><a href={telHref(settings.phoneE164)} className={`${row} items-center !text-[1.25rem] font-bold !text-white`}><span className={`${ico} !bg-accent`}><Icon name="phone" className="h-4 w-4" /></span>{settings.phone}</a></li>
            {[settings.email, settings.email2].filter(Boolean).map((e) => <li key={e}><a href={`mailto:${e}`} className={`${row} items-center break-all`}><span className={ico}><Icon name="mail" className="h-4 w-4" /></span>{e}</a></li>)}
            <li className={`${row} items-center`}><span className={ico}><Icon name="map" className="h-4 w-4" /></span>{settings.locality}, {settings.region} {settings.postalCode}</li>
            <li className={row}><span className={ico}><Icon name="clock" className="h-4 w-4" /></span><span className="pt-2">{hoursText(settings.hours).join(", ")}</span></li>
          </ul>
        </div>
        {form && <div className="rounded-[10px] border border-rule bg-white p-5 text-body sm:p-9"><LeadForm form={form} phone={settings.phone} /></div>}
      </div>
    </section>
  );
}

/** Under an inner page: the other services as a row of links. */
function More({ label, cards }: { label: string; cards: Card[] }) {
  if (!cards.length) return null;
  return (
    <section className="border-t border-rule bg-white py-10 lg:py-12">
      <div className="wrap flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
        <h2 className="h3 shrink-0 uppercase">{label}</h2>
        <ul className="flex flex-wrap gap-2">
          {cards.map((c) => <li key={c.href}><Link href={c.href} className="inline-flex rounded-[8px] border border-rule bg-paper px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-onaccent">{c.title}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
