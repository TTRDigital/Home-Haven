import { renderV5, v5Metadata } from "@/components/v5/render";
import { getAllPages } from "@/lib/content";

export const revalidate = 3600;
type Props = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const pages = await getAllPages();
  return pages.filter((p) => p.path !== "/").map((p) => ({ path: p.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props) {
  return v5Metadata((await params).path.join("/"));
}

export default async function V5Page({ params }: Props) {
  return renderV5((await params).path.join("/"));
}
