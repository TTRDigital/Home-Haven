import { renderV6, v6Metadata } from "@/components/v6/render";

export const revalidate = 3600;
export const generateMetadata = () => v6Metadata("/");

export default function V6Home() {
  return renderV6("/");
}
