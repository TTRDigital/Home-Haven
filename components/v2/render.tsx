import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPage, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { V2PageView } from "./V2PageView";

/** A second-version page is a design preview: never indexed, and its canonical is the main page. */
export async function v2Metadata(path: string): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) return {};
  return { ...pageMetadata(page, settings), robots: { index: false, follow: false } };
}

export async function renderV2(path: string) {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) notFound();
  return <V2PageView page={page} settings={settings} />;
}
