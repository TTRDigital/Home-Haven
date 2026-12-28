import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPage, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { V3PageView } from "./V3PageView";

/** A third-version page is a design preview: never indexed, and its canonical is the main page. */
export async function v3Metadata(path: string): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) return {};
  return { ...pageMetadata(page, settings), robots: { index: false, follow: false } };
}

export async function renderV3(path: string) {
  const [page, settings] = await Promise.all([getPage(path), getSettings()]);
  if (!page) notFound();
  return <V3PageView page={page} settings={settings} />;
}
