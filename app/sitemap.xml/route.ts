import { getAllPages } from "@/lib/content";
import { baseFor } from "@/lib/site";

export const revalidate = 3600;

/** Every indexable page, at the live site's sitemap address. */
export async function GET(req: Request) {
  const base = baseFor(req);
  const pages = (await getAllPages()).filter((p) => !/noindex/i.test(p.seo?.robots || ""));
  const urls = pages.map((p) => `  <url><loc>${base}${p.path === "/" ? "" : p.path}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
