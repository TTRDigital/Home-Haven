/**
 * Pages added to the ones the live site has, written from TTR's checked copy for Home Haven
 * (December 2026) and cut to a roofing-only site.
 */
import type { Page } from "@/lib/types";
import { roofRepair, stormDamage } from "./roofing.ts";
import { privacy, terms } from "./legal.ts";

export const addedPages: Page[] = [roofRepair, stormDamage, privacy, terms];
