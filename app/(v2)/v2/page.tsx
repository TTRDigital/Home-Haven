import { renderV2, v2Metadata } from "@/components/v2/render";

export const revalidate = 3600;
export const generateMetadata = () => v2Metadata("/");

export default function V2Home() {
  return renderV2("/");
}
