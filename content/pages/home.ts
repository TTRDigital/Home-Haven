import { CALL, page, photo } from "./build.ts";

export const home = page({
  id: "home",
  title: "Home",
  path: "/",
  seo: {
    title: "Roofing Contractor in Hamden, CT | Home Haven Roofing",
    description: "Family-owned roofing contractor in Hamden, CT. Roof replacement and repair, siding, windows, decks and restoration. Call (203) 507-3686 for a free estimate.",
  },
  heroImage: photo("roof-aerial"),
  eyebrow: "Built to Protect. Built to Last.",
  ctaLabel: "Get a Free Estimate",
  body: `
# Roofing Contractor in Hamden, CT

Home Haven Roofing and Restoration is a family-owned roofing contractor in Hamden, Connecticut. Founded by two brothers [with over 10 years of experience in the home improvement industry: confirm wording, item 17], we replace and repair roofs, install siding and windows, build decks, remodel bathrooms and restore homes after fire and water damage. Every project starts with a free estimate.

Family-owned and operated · Licensed and insured · CT Home Improvement Contractor Reg. [registration number] · Free estimates · [manufacturer certification badge, only if they hold one, Q11]

## What does Home Haven do?

Roofing is our specialty, and we cover the rest of the outside of your home, and some of the inside, with the same approach: do it right, and clean up after.

- **[Roof replacement](/roof-replacement-hamden-ct).** When a roof is worn out, we replace it with asphalt or architectural shingles or impact-resistant roofing options, then finish with a final inspection and cleanup. Most residential roof replacements are done in one day.
- **[Roof repair](/roof-repair-hamden-ct).** Leaks, water stains, missing or curling shingles: we inspect first and tell you whether a repair will do.
- **[Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct).** After a storm, we inspect the damage, guide you through the insurance claim and work directly with your insurance company when needed.
- **[Siding](/siding-replacement-hamden-ct).** Cracked, warped or faded siding replaced with new siding in the material and color you choose, installed with proper weatherproofing.
- **[Windows](/window-replacement-hamden-ct).** Double-hung, casement, sliding, picture, and bay and bow windows.
- **[Decks](/deck-builder-hamden-ct).** Custom decks in pressure-treated wood or composite, from simple layouts to multi-level decks with built-in seating, railings and stairs.
- **[Bath and shower remodeling](/bathroom-remodeling-hamden-ct).** Walk-in showers, custom tile, glass enclosures and bathtub replacements.
- **Fire and water damage restoration.** Putting your home back together after a fire or water damage. [One line on what the work covers, from the client, Q6.]

## Why do homeowners choose Home Haven?

Home Haven is run by two brothers [names, only if they want them shown]. [How they look after a customer's home, in their own words, Q12.] You get a free estimate, a detailed estimate of materials, cost and timeline before anything starts, and a final inspection and cleanup when the work is done.

- Family-owned and operated
- [Over 10 years of experience in the home improvement industry: confirm wording, item 17]
- Licensed and insured, CT HIC Reg. [registration number]
- Free estimates and professional inspections
- A detailed estimate of materials, cost and timeline before work starts
- [Their own reason homeowners pick them over other roofers, in their words, Q12]
- [Warranty, certification or membership, only what they confirm in writing, Q11, Q14]

## How does a project with Home Haven work?

1. **Free inspection or consultation.** We come out, look at the roof or the part of the home you're worried about, and tell you what we see.
2. **Detailed estimate.** You get a clear estimate of materials, cost and timeline, so you know what you're paying for before anything starts.
3. **Professional installation.** We do the work [by our own crew, or name the setup, Q24].
4. **Final inspection and cleanup.** We check the finished work and clean up before we leave.

## Do you help with storm damage and insurance claims?

Yes. If storm, fire or water damage hit your home, we help guide you through the insurance claim and work directly with your insurance company when needed. Your policy and your insurer decide what's covered; our part is to help you through the claim and fix the damage properly. [If they take urgent or after-hours calls for leaks, say so here, Q16 or call.] → [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)

## Where does Home Haven work?

We're based in Hamden and work with homeowners in [towns and areas they serve, Q8]. → [Towns we serve](/service-areas)

## See our work

[Six to nine job photos: before and afters, roofs, siding, decks. Only Home Haven's own photos, with the homeowner's OK to post. No stock or AI images.]

[Reviews: real reviews only, quoted with the reviewer's first name or initials and the source, and only where Home Haven has permission to show them. None are on the current site. Leave this block out until there are some.]

## Frequently asked questions

Q: Do you offer free estimates?
A: Yes. We give free estimates for all roofing and home improvement projects. We look at your home and give you a detailed estimate before any work starts.
Q: Are you licensed and insured?
A: Yes. Home Haven Roofing and Restoration is fully licensed and insured. Our Connecticut Home Improvement Contractor registration number is [registration number].
Q: How long does a roof replacement take?
A: Most residential roof replacements are completed in one day. The size of the roof, the weather and the materials you choose can change that, and we'll tell you the expected timeline in your estimate.
Q: Do you only work on roofs?
A: No. Roofing is our specialty, and we also replace siding and windows, build decks, remodel bathrooms and showers, and restore homes after fire and water damage.
Q: How soon can you start?
A: It depends on the size of the project and our schedule. We aim to start as quickly as possible without cutting corners on quality. [And we'll give you a start date with your estimate: only if they do, item 10.]

## Ready for a free estimate?

Call ${CALL} or send us the form, and we'll get back to you within 24 hours.

{form}
`,
});
