import { renderV3, v3Metadata } from "@/components/v3/render";
import { getAllPages } from "@/lib/content";

export const revalidate = 3600;
type Props = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const pages = await getAllPages();
  return pages.filter((p) => p.path !== "/").map((p) => ({ path: p.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props) {
  return v3Metadata((await params).path.join("/"));
}

export default async function V3Page({ params }: Props) {
  return renderV3((await params).path.join("/"));
}
