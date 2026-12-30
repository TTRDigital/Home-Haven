import { renderV4, v4Metadata } from "@/components/v4/render";
import { getAllPages } from "@/lib/content";

export const revalidate = 3600;
type Props = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const pages = await getAllPages();
  return pages.filter((p) => p.path !== "/").map((p) => ({ path: p.path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props) {
  return v4Metadata((await params).path.join("/"));
}

export default async function V4Page({ params }: Props) {
  return renderV4((await params).path.join("/"));
}
