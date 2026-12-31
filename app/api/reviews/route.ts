import { NextResponse } from "next/server";
import { getSettings } from "@/lib/content";
import { getReviews } from "@/lib/reviews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The reviews section asks this route when a visitor scrolls to it. Nothing is stored: Google's terms allow keeping the place ID only. */
export async function GET() {
  const settings = await getSettings();
  const data = await getReviews({ name: settings.businessName, town: `${settings.locality}, ${settings.region}`, phone: settings.phoneE164, widgetId: settings.google?.widgetId });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
