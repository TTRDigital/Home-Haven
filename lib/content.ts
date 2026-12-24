import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/lib/sanity/client";
import * as q from "@/lib/sanity/queries";
import { activeOffers } from "@/lib/site";
import { fallbackPages, fallbackSettings } from "@/content/site";
import type { FormDef, Page, SiteSettings } from "@/lib/types";

/**
 * Content API used by every page. Each function asks Sanity first and falls back to the
 * built-in copy of the live site when Sanity is not configured, empty or unreachable,
 * so the site never shows an empty page.
 */

type Light = Pick<Page, "_id" | "kind" | "title" | "path" | "heroImage"> & { seo: { robots?: string } };

/** Drop null values from a Sanity result so they do not hide the fallback's values. */
function stripNulls<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0))) as Partial<T>;
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const s = await sanityFetch<SiteSettings | null>(q.SETTINGS_QUERY);
  const all = s && s.businessName && s.phoneE164 ? { ...fallbackSettings, ...stripNulls(s) } : fallbackSettings;
  return { ...all, offers: activeOffers(all.offers) };
});

/** Lowercase, one leading slash, no trailing slash (the live site's address style). */
export const normalizePath = (p: string) => `/${p}`.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1").toLowerCase();

/** Every page address: Sanity documents plus any built-in page Sanity does not have yet. */
export const getAllPages = cache(async (): Promise<Light[]> => {
  const remote = (await sanityFetch<Light[]>(q.ALL_PAGES_QUERY)) || [];
  const valid = remote.filter((p) => p.title && /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/.test(p.path || ""));
  const have = new Set(valid.map((p) => p.path));
  return [...valid, ...fallbackPages.filter((p) => !have.has(p.path))];
});

export const getPage = cache(async (path: string): Promise<Page | undefined> => {
  const p = normalizePath(path);
  const remote = await sanityFetch<Page | null>(q.PAGE_QUERY, { path: p });
  return remote?.title && remote.sections?.length ? { ...remote, seo: stripNulls(remote.seo || {}) as Page["seo"] } : fallbackPages.find((x) => x.path === p);
});

export function formByKey(settings: SiteSettings, key?: string): FormDef | undefined {
  return settings.forms.find((f) => f.formKey === key) || settings.forms[0];
}
