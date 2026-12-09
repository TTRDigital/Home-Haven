import Link from "next/link";
import type { Atom, HeadingAtom, Img as ImgT, Page, Section, SiteSettings, TextAtom } from "@/lib/types";
import { getPage } from "@/lib/content";
import { createPicker, galleryPhotos } from "@/lib/photos";
import { plainText, telHref } from "@/lib/site";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";
import { QuoteButton } from "@/components/forms/QuoteDialog";
import { Accent, BlockView, blocksOf, type Block } from "./Sections";
import { GalleryGrid } from "./GalleryGrid";

/**
 * Every page: a bright banner with the page's one H1, then its sections laid out by what they
 * hold (components/page/Sections.tsx). The home page adds the service list and the gallery.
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

  const pick = createPicker([page.heroImage?.src || "", ...page.sections.flatMap((s) => s.atoms.flatMap((a) => (a._type === "img" ? [a.image.src] : [])))]);
  const blocks = blocksOf(sections);
  const facts = home ? await homeFacts() : [];
  const menuLabel = [...settings.headerNav.flatMap((n) => n.children || []), ...settings.headerNav].find((n) => n.href === page.path)?.label;

  // Rhythm: white banner, then light tint / white / light tint... The section with the form closes the page.
  const closing = blocks.findIndex((b) => b.layout === "cta");
  const cut = closing < 0 ? blocks.length : closing;
  type Part = { key: string; block?: Block; extra?: "services" | "gallery" };
  const parts: Part[] = [
    ...blocks.slice(0, cut).map((b) => ({ key: b.sections[0]._key, block: b })),
    ...(home ? [{ key: "services", extra: "services" as const }, { key: "gallery", extra: "gallery" as const }] : []),
    ...blocks.slice(cut).map((b) => ({ key: b.sections[0]._key, block: b })),
  ];
  const start = page.heroImage ? 0 : 1;
  const toneAt = (i: number): "paper" | "tint" => ((i + start) % 2 === 0 ? "tint" : "paper");

  return (
    <>
      <Banner lead={lead} image={page.heroImage || null} eyebrow={home ? settings.tagline : menuLabel || page.title} settings={settings} tall={home} />
      {facts.length > 0 && <Facts items={facts} />}
      {parts.map((p, i) =>
        p.block ? <BlockView key={p.key} block={p.block} ctx={{ settings, pick, tone: toneAt(i) }} />
        : p.extra === "services" ? <Services key={p.key} settings={settings} tone={toneAt(i)} />
        : <Gallery key={p.key} images={galleryPhotos()} tone={toneAt(i)} />,
      )}
    </>
  );
}

/** Bright banner: the photo on the right fading into white on the left, so the headline is easy to read. */
function Banner({ lead, image, eyebrow, settings, tall }: { lead: Atom[]; image: ImgT | null; eyebrow?: string; settings: SiteSettings; tall: boolean }) {
  const h1 = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level === 1);
  const sub = lead.find((a): a is HeadingAtom => a._type === "hdg" && a.level !== 1);
  const text = lead.find((a): a is TextAtom => a._type === "rt");
  const words = (
    <>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {h1 && <h1 className={`h1 mt-5 ${image ? "max-w-[640px]" : "max-w-[900px]"}`}><Accent text={h1.text} /></h1>}
      {sub && <h2 className="mt-5 max-w-[560px] font-serif text-[1.45rem] italic leading-snug text-accent md:text-[1.7rem]">{sub.text}</h2>}
      {text && <div className={`lede mt-6 ${image ? "max-w-[500px]" : "max-w-[720px]"}`}><RichText value={text.body} /></div>}
    </>
  );
  const actions = (
    <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-3.5">
      <QuoteButton formKey={settings.headerCta.formKey} className="btn">{settings.headerCta.label}</QuoteButton>
      <a href={telHref(settings.phoneE164)} className="btn btn-ghost">{settings.phone}</a>
    </div>
  );
  if (!image)
    return (
      <section className="border-b border-rule bg-tint">
        <div className="wrap py-16 md:py-24">{words}</div>
      </section>
    );
  return (
    <section className={`relative overflow-hidden bg-white p-3.5 pb-0 md:p-0 ${tall ? "md:min-h-[680px]" : "md:min-h-[600px]"}`}>
      <div className="frame relative h-[270px] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[66%] md:!rounded-none">
        <Img image={image} fill priority sizes="(min-width: 768px) 66vw, 100vw" className="object-cover object-[60%_40%]" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 hidden md:block" style={{ background: "linear-gradient(90deg,#fff 0%,#fff 36%,rgba(255,255,255,.88) 46%,rgba(255,255,255,.35) 62%,rgba(255,255,255,0) 78%)" }} />
      <div className={`wrap relative !px-1.5 pb-10 pt-8 md:!px-10 ${tall ? "md:pb-[120px] md:pt-[132px]" : "md:pb-24 md:pt-24"}`}>
        {words}
        {actions}
      </div>
    </section>
  );
}

/** Three plain facts under the home banner: the first lines of the roof page's "Why Choose" list (the live site's words). */
async function homeFacts(): Promise<string[]> {
  const roof = await getPage("/new-page");
  const why = roof?.sections.find((s) => s.atoms.some((a) => a._type === "hdg" && /^why choose/i.test(a.text)));
  const list = why?.atoms.find((a) => a._type === "list");
  return list && list._type === "list" ? list.items.slice(0, 3).map((i) => plainText(i.body as never)) : [];
}

function Facts({ items }: { items: string[] }) {
  return (
    <section className="border-y border-rule bg-white" aria-label="Home Haven">
      <ul className="wrap grid md:grid-cols-3">
        {items.map((t, i) => (
          <li key={t} className={`flex items-center gap-3.5 py-5 text-[16px] text-ink md:py-[26px] ${i ? "border-t border-rule md:border-l md:border-t-0 md:pl-8" : ""}`}>
            <span aria-hidden="true" className="h-px w-[22px] shrink-0 bg-soft" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The services, named and linked as in the menu: a calm ruled list. */
function Services({ settings, tone }: { settings: SiteSettings; tone: "paper" | "tint" }) {
  const group = settings.headerNav.find((n) => n.children?.length);
  if (!group) return null;
  return (
    <section className={`section ${tone === "tint" ? "bg-tint" : "bg-paper"}`}>
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <h2 className="h2" data-reveal="">{group.label}</h2>
        <ul className="border-t border-rule">
          {group.children!.map((c, i) => (
            <li key={c.href} className="border-b border-rule" data-reveal="" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
              <Link href={c.href} className="group flex items-center gap-5 py-6 transition-[padding] duration-500 ease-out hover:pl-3 md:gap-8 md:py-8">
                <span className="w-7 shrink-0 text-[12.5px] font-semibold tracking-[0.18em] text-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-serif text-[1.7rem] leading-tight text-ink md:text-[2.5rem]">{c.label}</span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-rule text-ink transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white md:h-12 md:w-12"><Icon name="arrow" className="h-4 w-4" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Gallery({ images, tone }: { images: ImgT[]; tone: "paper" | "tint" }) {
  if (!images.length) return null;
  return (
    <section className={`section ${tone === "tint" ? "bg-tint" : "bg-paper"}`}>
      <div className="wrap">
        <h2 className="h2 mb-10" data-reveal="">Gallery</h2>
        <GalleryGrid images={images} />
      </div>
    </section>
  );
}
