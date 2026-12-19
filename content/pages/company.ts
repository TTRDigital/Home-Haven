import { CALL, page } from "./build.ts";

export const faq = page({
  id: "faq",
  title: "FAQ",
  path: "/faq",
  seo: {
    title: "Roofing and Home Improvement FAQ | Home Haven Roofing",
    description: "Answers from Home Haven, a Hamden, CT roofer: free estimates, roof replacement and repair, storm damage and insurance claims, siding and windows. Call us.",
  },
  body: `
# Roofing and Home Improvement Questions

Answers to common roofing questions from Home Haven Roofing and Restoration in Hamden, CT, plus storm damage, siding, windows and free estimates. If yours isn't here, call ${CALL} and ask us directly.

## How do estimates and scheduling work?

Q: Do you offer free estimates?
A: Yes, on every roofing and home improvement project. We look at your home, talk through what you need, and give you a detailed estimate so you can decide with the full picture. → [Free estimates](/free-estimate)
Q: How do I schedule an estimate?
A: Call us or send the estimate form on this site. We'll set up a time that suits you for one of our team to come to your home and give you the free estimate. → [Contact us](/contact)
Q: How soon can you start my project?
A: That depends on how big the job is and what's already on our schedule. We try to start as soon as we can without letting quality slip.
Q: [Do you offer financing?]
A: [Only if they do, with its limits, Q15. Otherwise leave this question out.]

## What should I know about a new roof?

Q: How do I know if my roof needs replacing?
A: The usual signs are missing or curling shingles, leaks, sagging spots, a lot of granules in the gutters, and a roof that's [over 20, item 18] years old. We inspect the roof and tell you whether a repair will do or it's time to replace it. → [Roof replacement](/roof-replacement-hamden-ct)
Q: Can my roof be repaired instead of replaced?
A: Often, when the damage is in one area and the rest of the roof is sound. When shingles are failing across the roof or leaks keep returning, a new roof is usually the better use of your money. → [Roof repair](/roof-repair-hamden-ct)
Q: How long does a roof replacement take?
A: One day, for most residential roof replacements. A larger roof, bad weather or the material you pick can stretch that, and your estimate gives the timeline.
Q: What types of roofing materials do you install?
A: Asphalt shingles, architectural shingles and impact-resistant roofing options, among other durable roofing systems. We'll help you choose one that suits your home and your budget. [Name any other roof types only if they install them, Q6.]
Q: How much does a new roof cost?
A: Size, pitch, the material you choose and what we find under the old shingles all affect the price, so we don't guess. The free estimate spells out materials, cost and timeline first. → [Roof replacement](/roof-replacement-hamden-ct)
Q: What should I do if my roof is leaking?
A: Catch the drip, move belongings out of the way, keep clear of wet light fixtures, and take dated photos. Then call us to book an inspection. → [Roof repair](/roof-repair-hamden-ct)

## What about storm damage and insurance claims?

Q: Do you help with insurance claims for storm or water damage?
A: Yes. When storm, fire or water damage is involved, we can help guide you through your claim and work directly with your insurance company when needed. Your insurer decides what the policy covers. → [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)
Q: Should I call my insurance company or a roofer first?
A: Your policy says how and when damage has to be reported, so start there, or ask your agent. A free inspection and estimate from us is something you can share with your insurer. → [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)
Q: How do I know a roofer at my door after a storm is legitimate?
A: Look up their Home Improvement Contractor registration on Connecticut's license lookup, get a signed written contract, and be wary of anyone who wants a big payment up front or a decision on the spot. → [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)
Q: [Do you offer emergency or after-hours service?]
A: [Only once Home Haven answers item 23. Until then, leave this question out.]

## What about siding and windows?

Q: How do I know when to replace my siding?
A: Watch for panels that crack, warp or come loose, paint or color that fades and peels, mold or moisture, rot you can see, and energy bills that creep up. → [Siding replacement](/siding-replacement-hamden-ct)
Q: When is it time for new windows?
A: Drafts, fog between the panes, windows that stick, climbing heating bills, and cracked or warped frames all point to replacement. → [Window replacement](/window-replacement-hamden-ct)
Q: Which window styles do you install?
A: Styles include double-hung, casement, sliding, picture, and bay and bow. → [Window replacement](/window-replacement-hamden-ct)

## Who is Home Haven?

Q: What services do you offer? Is it only roofing?
A: Roofing is our specialty: roof replacement, roof repair and storm damage. We also install siding and windows, build decks, remodel bathrooms and showers, and do fire and water damage restoration. → [All our services](/)
Q: Are you licensed and insured?
A: Yes, fully licensed and insured, which protects both our team and our customers. Our Connecticut Home Improvement Contractor registration number is HIC.0704461.
Q: [What warranty comes with your work?]
A: [Only as Home Haven confirms it in writing, by trade, items 8, 26 and 29. Otherwise leave this question out.]
Q: Why choose Home Haven Roofing and Restoration?
A: We're a family-owned company run by two brothers [with over a decade of experience in home improvement: confirm wording, item 17]. We pride ourselves on honest service and high-quality work, and we treat your home as if it were our own. → [About us](/about)
Q: Where are you based?
A: In Hamden, Connecticut. [Street address or service area as Home Haven decides, item 12.] → [Contact us](/contact)
Q: [Which towns do you serve?]
A: [Hamden and the towns they confirm, Q8, with a link to the towns page. Until they answer, leave this question out.]

## Still have a question?

Ask us by phone at ${CALL}, or use the form and we'll get back to you within 24 hours.

{form}
`,
});

export const contact = page({
  id: "contact",
  title: "Contact",
  path: "/contact",
  seo: {
    title: "Contact Home Haven Roofing and Restoration | Hamden, CT",
    description: "Call (203) 507-3686 or send the form to reach Home Haven Roofing and Restoration in Hamden, CT. Free estimates; we reply to requests within 24 hours.",
  },
  body: `
# Contact Home Haven Roofing and Restoration

Have a question, or ready to start a roofing or home improvement project? Call Home Haven Roofing and Restoration at ${CALL} or send the form below, and we'll get back to you within 24 hours. We're a family-owned company in Hamden, CT, and we treat every customer like a neighbor.

**Phone:** [(203) 507-3686](tel:+12035073686)

**Email:** [nick@homehavenct.com](mailto:nick@homehavenct.com) [confirm this is the address to publish, or give a general one; it shows a first name, items 19 and 30]

**Mail:** [mailing address to show, as Home Haven chooses, item 12]

**Hours:** [office hours, and whether they answer calls outside them, Q19, item 30]

**Area we serve:** Hamden and [towns and areas they serve, Q8]

## Get Your Free Estimate

Tell us a little about your project and we'll get back to you within 24 hours. Prefer to talk? Call ${CALL}.

{form}

## How do I get a free estimate?

Call us or send the form. We'll arrange a time that works for you, come to your home, look at the roof or the part of the house you're thinking about, and give you a free, detailed estimate of materials, cost and timeline. → [Free estimates](/free-estimate)

## What happens after I send the form?

We get back to you within 24 hours to talk about your project and book the visit. You'll have your detailed estimate before any work starts.

## What should I tell you about my project?

A few details help us come prepared: your town, what you need (a roof, siding, windows or something else), what you've noticed, such as a leak, missing shingles or a drafty window, and when you'd like the work done. If you can safely take photos from the ground, they help too. Please don't climb onto the roof.

## Is your roof leaking right now?

Until the roof is repaired, set a bucket under the drip, move furniture and rugs aside, stay away from wet light fixtures and outlets, and photograph the damage with the date. Then call us at ${CALL} to book an inspection. → [Roof repair](/roof-repair-hamden-ct) [If Home Haven takes urgent or after-hours calls, say so here with the hours, item 23. Until then, this section promises no emergency service and no response time.]

## Which areas do you serve?

We're based in Hamden and work with homeowners in [towns and areas they serve, Q8]. → [Towns we serve](/service-areas)

Related pages: [Home](/) · [Roof replacement](/roof-replacement-hamden-ct) · [Siding replacement](/siding-replacement-hamden-ct) · [Window replacement](/window-replacement-hamden-ct) · [About us](/about)
`,
});

export const about = page({
  id: "about",
  title: "About Us",
  path: "/about",
  seo: {
    title: "About Home Haven Roofing and Restoration | Hamden, CT",
    description: "Home Haven Roofing and Restoration is a family-owned Hamden, CT company run by two brothers: roofing, siding, windows, decks, baths and restoration.",
  },
  ctaLabel: "Get a Free Estimate",
  body: `
# About Home Haven Roofing and Restoration

Home Haven Roofing and Restoration is a family-owned home improvement company in Hamden, Connecticut, founded by two brothers [with over 10 years of experience in the home improvement industry: confirm wording, item 17]. Roofing is our specialty. We also do siding, windows, decks, bathrooms, and fire and water damage restoration.

[Photo of the two brothers, or the brothers with their crew on a job, item 31. Their own photo only; no stock or AI images.]

## Who runs Home Haven?

Home Haven is run by two brothers, [their first names and what each one does, only if they want names shown, item 19]. [Two or three sentences in their own words: how they got into the trade and what each of them looks after on a job, item 31. Leave this out rather than write it for them.]

[Who else is on the team, and whether the brothers' own crew does the installs, Q24, item 15.]

## Why did the brothers start Home Haven?

They started the business with a simple goal: honest work, high-quality craftsmanship, and service homeowners can truly count on. [When they started Home Haven and what led them to it, in their words, item 31.]

## What does Home Haven do?

- **[Roofs](/roof-replacement-hamden-ct).** Full roof replacements, roof repairs and storm damage.
- **[Siding](/siding-replacement-hamden-ct).** Old siding removed and new siding installed with proper weatherproofing.
- **[Windows](/window-replacement-hamden-ct).** Double-hung, casement, sliding, picture, and bay and bow windows.
- **[Decks](/deck-builder-hamden-ct).** Pressure-treated wood and composite decks, including multi-level designs.
- **[Bathrooms](/bathroom-remodeling-hamden-ct).** Walk-in showers, custom tile and bathtub replacements.
- **Fire and water damage restoration.** Helping homeowners restore, improve and protect their homes. [What the work covers, item 1, Q6.]

## How does Home Haven work on your home?

As a family-run business, we take pride in every job and treat every home as if it were our own. That comes down to a few habits:

- **Honest pricing and clear communication.** You get a detailed estimate of materials, cost and timeline before any work starts, and straight answers from the first visit to the cleanup.
- **Careful work.** Quality materials, installed properly, and checked again at the end.
- **A clean finish.** Roof, siding and window jobs end with a final inspection and cleanup before we leave.

[One thing they do on every job that other contractors don't, in their own words, Q12.]

## Is Home Haven licensed and insured?

Yes. We're fully licensed and insured. Our Connecticut Home Improvement Contractor registration is HIC.0704461, under Home Haven Roofing and Home Improvements LLC, and you can look it up on the state's license lookup before you hire us. [The state's registration record spells the name as one word, HOMEHAVEN ROOFING AND HOME IMPROVEMENTS LLC: confirm the spelling with Home Haven before staging, item 16.]

## Where does Home Haven work?

Hamden is home base. From there we serve homeowners in [towns and areas they serve, Q8]. → [Towns we serve](/service-areas)

[What homeowners say: real reviews only, with permission, item 20. Leave this block out until there are some. Never star ratings or review counts.]

## Let's talk about your home

To set up your free estimate, call ${CALL} or fill in the form. We'll be in touch within 24 hours. You can also [contact us](/contact).

Related pages: [Home](/) · [Roof replacement](/roof-replacement-hamden-ct) · [Siding replacement](/siding-replacement-hamden-ct) · [FAQ](/faq)

{form}
`,
});

export const serviceAreas = page({
  id: "service-areas",
  title: "Service Areas",
  path: "/service-areas",
  seo: {
    title: "Towns We Serve Around Hamden, CT | Home Haven Roofing",
    description: "Based in Hamden, CT, Home Haven Roofing and Restoration serves homeowners in [area, Q8]. See if we cover your town and get a free estimate today.",
  },
  body: `
# Towns We Serve Around Hamden, CT

Home Haven Roofing and Restoration is a roofing contractor based in Hamden, CT, working with homeowners in Hamden and [the towns and areas they confirm, Q8]. If you're looking for a roofer near Hamden and aren't sure whether we cover your town, call ${CALL} and ask. Wherever you live, the estimate is free.

## Which towns does Home Haven serve?

[Town list from Home Haven, item 37: one line per town, in the order they choose. A town links to its own page only once that page is written and live.]

[If Home Haven keeps the wording on today's contact page instead of naming towns: "We're based in Hamden and help homeowners across Connecticut. Call us to check your town." Confirm which, item 37.]

## Is my town in your service area?

The quickest way to know is to ask. Call ${CALL}, or put your town or ZIP code in the estimate form, and we'll let you know when we get back to you.

## What can Home Haven do at your home?

The same services wherever you are:

- [Roof replacement](/roof-replacement-hamden-ct)
- [Roof repair](/roof-repair-hamden-ct)
- [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)
- [Siding replacement](/siding-replacement-hamden-ct)
- [Window replacement](/window-replacement-hamden-ct)
- [Decks](/deck-builder-hamden-ct)
- [Bath and shower remodeling](/bathroom-remodeling-hamden-ct)
- Fire and water damage restoration

## How does a project work if I live outside Hamden?

Just the same as in Hamden. We visit for a free inspection or consultation, you get a detailed estimate of materials, cost and timeline before anything starts, we do the work, and roof, siding and window jobs finish with a final inspection and cleanup.

## Service area FAQ

Q: Where is Home Haven based?
A: In Hamden, Connecticut. [Street address or service area as Home Haven decides, item 12.]
Q: Is the estimate free outside Hamden too?
A: Yes. Estimates are free on every roofing and home improvement project.
Q: [Do you work in my town if it isn't on the list?]
A: [Only once Home Haven says how they handle towns outside their list, item 37. Until then, leave this question out.]

## Get your free estimate

Call ${CALL} or send the form, and we'll get back to you within 24 hours.

Related pages: [Home](/) · [Roof replacement](/roof-replacement-hamden-ct) · [Siding replacement](/siding-replacement-hamden-ct) · [Contact](/contact)

{form}
`,
});

export const freeEstimate = page({
  id: "free-estimate",
  title: "Free Estimate",
  path: "/free-estimate",
  seo: {
    title: "Free Roof Estimate in Hamden, CT | Home Haven Roofing",
    description: "Request a free roof estimate or a free estimate for siding, windows, decks or bathrooms in Hamden, CT. Home Haven replies within 24 hours: (203) 507-3686.",
  },
  ctaLabel: "Get My Free Estimate",
  body: `
# Free Roof and Home Improvement Estimates in Hamden, CT

Get a free roof estimate, or a free estimate for siding, windows, a deck, a bathroom or restoration work, from Home Haven Roofing and Restoration in Hamden, CT. Fill in the short form and we'll reply within 24 hours to set up a visit, or call ${CALL}.

## Get Your Free Estimate

Tell us a little about your project and we'll get back to you within 24 hours. Prefer to talk? Call ${CALL}.

{form}

## What does the free estimate include?

We come to your home at a time that suits you, look at the work with you, and give you a detailed estimate of materials, cost and timeline before anything starts. What we look at depends on the job:

- **Roofs:** a free roof inspection, and a straight answer on whether a repair will do or the roof needs replacing. → [Roof replacement](/roof-replacement-hamden-ct)
- **Siding:** a consultation and an inspection of the siding you have now. → [Siding replacement](/siding-replacement-hamden-ct)
- **Windows:** a consultation on your goals, the styles you like and your budget. → [Window replacement](/window-replacement-hamden-ct)
- **Decks:** a talk about your plans, the space and your budget, and a look around your property. → [Decks](/deck-builder-hamden-ct)
- **Bathrooms:** a talk about your goals, the layout and the look you want. → [Bath and shower remodeling](/bathroom-remodeling-hamden-ct)
- **Storm, fire or water damage:** a look at the damage, and help guiding your insurance claim if you're making one. [What the restoration estimate covers, item 36.] → [Storm damage and insurance claims](/storm-damage-roof-repair-hamden-ct)

## Is the estimate really free?

Yes. Estimates are free on all our roofing and home improvement projects. [Add "and there's no obligation to go ahead" only if Home Haven confirms it, item 38.]

## How soon will I hear back?

Within 24 hours of sending the form. We'll talk through the project and book a time for one of our team to visit. [Confirm the 24 hours still holds once the AI agent answers first, item 19.]

## Would you rather talk it through first?

Call ${CALL}. [Office hours, item 30.]

**Built to Protect. Built to Last.**

Related pages: [Home](/) · [Roof replacement](/roof-replacement-hamden-ct) · [Siding replacement](/siding-replacement-hamden-ct) · [Contact](/contact)
`,
});
