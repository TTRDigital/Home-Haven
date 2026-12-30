import { renderV4, v4Metadata } from "@/components/v4/render";

export const revalidate = 3600;
export const generateMetadata = () => v4Metadata("/");

export default function V4Home() {
  return renderV4("/");
}
