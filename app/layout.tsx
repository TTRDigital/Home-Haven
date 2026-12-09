import type { Metadata, Viewport } from "next";
import { Figtree, Newsreader } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// Headings: Newsreader (regular, with one phrase in italic). Body and labels: Figtree.
const serif = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", style: ["normal", "italic"] });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Home Haven Roofing and Restoration", template: "%s" },
  icons: { icon: [{ url: "/images/brand/favicon.ico" }, { url: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/images/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
