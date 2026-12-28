import { renderV3, v3Metadata } from "@/components/v3/render";

export const revalidate = 3600;
export const generateMetadata = () => v3Metadata("/");

export default function V3Home() {
  return renderV3("/");
}
