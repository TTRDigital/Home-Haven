import { renderV5, v5Metadata } from "@/components/v5/render";

export const revalidate = 3600;
export const generateMetadata = () => v5Metadata("/");

export default function V5Home() {
  return renderV5("/");
}
