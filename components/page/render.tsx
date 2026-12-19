import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPage, getSettings } from "@/lib/content";
import { breadcrumbJsonLd, businessJsonLd, faqJsonLd, firstText, isNoindex, pageMetadata, serviceJsonLd, visibleFaqs, webPageJsonLd } from "@/lib/seo";
import { servicePaths } from "@/content/site";
import { JsonLd } from "@/components/blocks/JsonLd";
import { PageView } from "./PageView";

export async function metadataFor(path: string): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) return {};
  return pageMetadata(page, settings);
}

/** Renders any page of the site. */
export async function renderPath(path: string) {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) notFound();
  const faqs = visibleFaqs(page);
  const ld: object[] = [webPageJsonLd(page, page.seo.description || firstText(page).slice(0, 160)), breadcrumbJsonLd(page)];
  if (faqs.length && !isNoindex(page)) ld.push(faqJsonLd(faqs));
  // The business itself on the home and contact pages; each trade page describes its service
  if (page.path === "/" || page.path === "/contact") ld.push(businessJsonLd(settings));
  if (servicePaths.includes(page.path)) ld.push(serviceJsonLd(page, settings));
  return (
    <>
      <PageView page={page} settings={settings} />
      {ld.map((d, i) => <JsonLd key={i} data={d} />)}
    </>
  );
}
