import { renderV6, v6Metadata } from "@/components/v6/render";
import { getAllPages } from "@/lib/content";

export const revalidate = 3600;
type Props = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const pages = await getAllPages();
  return pages.filter((p) => p.path !== "/").map((p) => ({ path: p.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props) {
  return v6Metadata((await params).path.join("/"));
}

export default async function V6Page({ params }: Props) {
  return renderV6((await params).path.join("/"));
}
