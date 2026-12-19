/**
 * The new site's pages, written from TTR's checked copy for Home Haven (Dec 18, 2026). Three pages
 * in that copy are held from launch and are not built: fire and water damage restoration (what the
 * work covers is not known yet), our work (no job photos yet) and the town pages (no town but
 * Hamden is confirmed). Nothing links to them until they exist.
 */
import type { Page } from "@/lib/types";
import { home } from "./home.ts";
import { roofReplacement, roofRepair, stormDamage } from "./roofing.ts";
import { siding, windows, decks, bath } from "./trades.ts";
import { about, contact, faq, freeEstimate, serviceAreas } from "./company.ts";
import { privacy, terms } from "./legal.ts";

/** The trade pages, in menu order. */
export const tradePages: Page[] = [roofReplacement, roofRepair, stormDamage, siding, windows, decks, bath];

export const launchPages: Page[] = [home, ...tradePages, serviceAreas, about, faq, contact, freeEstimate, privacy, terms];
