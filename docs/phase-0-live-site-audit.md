# Phase 0: live site audit

Audited 2026-12-09 by crawling https://www.homehavenct.com (all 11 sitemap URLs, plus probes of other addresses). The live site is a **Squarespace** site for Home Haven Roofing and Restoration.

## 1. Business facts as shown live (keep exactly)

| Fact | Live value |
|---|---|
| Name | Home Haven Roofing and Restoration (site title in capitals: HOME HAVEN ROOFING AND RESTORATION; logo line: Roofing · Restoration · Remodel) |
| Phone | (203) 507-3686 (also written 203-507-3686 on the contact page) |
| Email | nick@homehavenct.com |
| Location shown | P.O Box 185303, Hamden, CT 06518 (footer). No street address anywhere, so the new site shows **Hamden, CT 06518** only |
| Footer line | "A home’s haven starts from above." · "© 2026 All Rights Reserved" |
| Header menu | Home · About Us · Services (Roof Replacements, Siding, Windows, Decks, Baths and Showers) · FAQ · button "Get Free Quote" (goes to `/contact-5`) |
| Hours, social links, map | none on the live site |
| Tracking | no Google Tag Manager or GA tag found in the HTML (Squarespace analytics only) |
| Canonical host | `https://www.homehavenct.com` (bare domain and http 301 to www) |

## 2. URLs

URLs have **no trailing slash** (the slash form also answers 200 on Squarespace). No page sets a robots meta tag, so all are indexable. Structured data is only Squarespace's `WebSite` (plus `Product`/`Offer` on the store item). No rating or review markup.

| Path | In menu as | Title | Meta description | H1 on live | Words | FAQs |
|---|---|---|---|---|---|---|
| `/home` | Home | HOME HAVEN ROOFING AND RESTORATION \| Protect Your Home Today – Request a Free Quote | Home Haven Roofing offers high-quality roofing, siding, windows, and home restoration services in Hamden, CT. Get your free quote today for durable home solutions. | three H1s: "Built to Protect. Built to Last.", "About Home Haven", "Get Your Free Estimate Today!" | 125 |  |
| `/about` | About Us | About Us \| Trustworthy Home Exterior Solutions - Get Your Free Quote — HOME HAVEN ROOFING AND RESTORATION | Home Haven Roofing and Restoration provides reliable roofing, siding, windows, and home restoration services in Hamden, CT. Contact us for a free estimate today. | Who we are | 182 |  |
| `/new-page` | Roof Replacements | Roof Replacements \| Protect Your Home Today — Request a Free Quote — HOME HAVEN ROOFING AND RESTORATION | Reliable roof replacement services by Home Haven Roofing and Restoration. Quality craftsmanship, free estimates, and durable roofing solutions to protect and enhance your home. | none (page heading is an H2: "Roof Replacement") | 395 |  |
| `/siding` | Siding | Siding \| Enhance Your Home Today — HOME HAVEN ROOFING AND RESTORATION | Expert siding replacement and installation services to enhance and protect your home. Get durable, quality siding solutions with Home Haven Roofing and Restoration. | none (H2: "Siding Replacement") | 424 |  |
| `/new-page-1` | Windows | Windows \| Upgrade Today – Enhance Comfort & Style — HOME HAVEN ROOFING AND RESTORATION | Get professional window installation and replacement services to enhance home efficiency, curb appeal, and comfort. Free estimates available. | one empty H1 (page heading is an H3: "Window Installation and Replacement") | 435 |  |
| `/decks` | Decks | Decks \| Create Your Perfect Outdoor Space - Get Started Today — HOME HAVEN ROOFING AND RESTORATION | Build durable, custom decks with Home Haven Roofing & Restoration in Hamden, CT. Enhance your outdoor living space with professional deck construction and design services. | none (H2: "Deck Construction") | 376 |  |
| `/baths-and-showers` | Baths and Showers | Baths and Showers \| Transform Your Bathroom Today - Schedule Now — HOME HAVEN ROOFING AND RESTORATION | Expert bath and shower remodeling services for modern, durable, and stylish bathrooms. Free estimates. Improve comfort and home value today. | none (H2: "Bath & Shower Remodeling") | 380 |  |
| `/faq-1` | FAQ | FAQ \| Request a Free Quote Today — HOME HAVEN ROOFING AND RESTORATION | Discover reliable home improvement services including roofing, siding, windows, and restorations. Get free estimates and trusted craftsmanship for your home projects. | none (H2: "Frequently Asked Questions") | 464 | 11 |
| `/contact-5` | Get Free Quote | Contact \| Get Your Free Quote Today — HOME HAVEN ROOFING AND RESTORATION | Contact Home Haven Roofing and Restoration for expert roofing, siding, and window services in Connecticut. Get a free quote and quality work from trusted local professionals. | none (H2: "Contact Information") | 130 |  |
| `/store` | (not in menu) | Store 2 — HOME HAVEN ROOFING AND RESTORATION | (none) | none (H2: "Store") | 30 |  |
| `/store/p/roof-replacement-and-repair` | (not in menu) | Roof Replacement and Repair — HOME HAVEN ROOFING AND RESTORATION | (none) | Roof Replacement and Repair | 15 |  |

### Other addresses

| Address | Live answer | Note |
|---|---|---|
| `/` | 200 | same page as `/home`; canonical of both is `https://www.homehavenct.com` |
| `/services` | 302 to `/new-page` | the menu folder |
| `/cart` | 200 | empty Squarespace cart |
| `/sitemap.xml`, `/robots.txt` | 200 | Squarespace defaults (robots.txt blocks a list of AI crawlers) |
| `/contact`, `/faq`, `/roofing`, `/privacy-policy`, `/sitemap_index.xml` | 404 | never existed |
| `/wp-content/uploads/...` | not applicable | the site was never WordPress; images are on `images.squarespace-cdn.com`, a host we do not control, so those image URLs cannot be kept or redirected |

### Plan for each URL (for approval)

- Keep as they are, no slash: `/`, `/about`, `/new-page`, `/siding`, `/new-page-1`, `/decks`, `/baths-and-showers`, `/faq-1`, `/contact-5`.
- `/home` → 301 to `/` (it is the same page and already canonicalises to the root).
- `/services` → 301 to `/new-page` (as live, but permanent).
- `/store`, `/store/p/roof-replacement-and-repair`, `/cart` → 301 to `/new-page`. They are a leftover Squarespace shop ("Store 2", one item "Roof Replacement and Repair" at $0.00 with an Add To Cart button). Nothing can be bought. Say if you would rather keep them.
- The odd slugs (`/new-page`, `/new-page-1`, `/faq-1`, `/contact-5`) stay, since they are the indexed addresses. Renaming them to `/roof-replacement` etc. with 301s is possible later if TTR wants it.

## 3. One H1 per page

No live page has exactly one proper H1 except About ("Who we are") and the store item. Proposal, keeping every word:

| Page | H1 on the new site | Change |
|---|---|---|
| Home | Built to Protect. Built to Last. | the other two H1s become H2s |
| About | Who we are | none |
| Roof Replacements | Roof Replacement | H2 becomes H1 |
| Siding | Siding Replacement | H2 becomes H1 |
| Windows | Window Installation and Replacement | H3 becomes H1; the empty H1 is dropped |
| Decks | Deck Construction | H2 becomes H1 |
| Baths and Showers | Bath & Shower Remodeling | H2 becomes H1 |
| FAQ | Frequently Asked Questions | H2 becomes H1 |
| Contact | Contact Information | H2 becomes H1 |

Live typo found (kept as live unless TTR says to fix): Baths page heading reads "T ransform Your Bathroom…" (stray space); several pages say "we’ll get back to you as within 24 hours".

## 4. Images

Every image on the live site, checked by eye:

| Image (Squarespace file name) | Page | What it is | Usable under "real photos only"? |
|---|---|---|---|
| Untitled.png (cf4a41e2) | all (header) | Logo: grey H with a roof, "HOME HAVEN, Roofing · Restoration · Remodel" | Yes (logo) |
| ChatGPT Image Mar 7, 2026, 10_20_00 AM.png | /home banner, /about | AI-generated picture of a shingle roof on a house | No: AI-generated, not a real job |
| Inspecting the home restoration project.png | /home | Line drawing of two men in Home Haven shirts facing a house | No: illustration |
| ChatGPT Image … 10_39_59 AM.png | /new-page | AI-generated close-up of asphalt shingles | No |
| ChatGPT Image … 02_21_35 PM.png | /siding | AI-generated siding corner with stone base | No |
| ChatGPT Image … 02_47_29 PM.png | /new-page-1 | AI-generated window in green siding | No |
| ChatGPT Image … 03_21_39 PM.png | /decks | AI-generated deck with seating and lights | No |
| ChatGPT Image … 03_36_03 PM.png | /baths-and-showers | AI-generated tiled walk-in shower | No |
| ChatGPT Image … 07_42_40 PM.png | /contact-5 | Outline of Connecticut with a pin and "Proudly Serving The State of Connecticut" | Graphic, not a photo |
| contact-us-1908762_1280.png (two crops) | /contact-5 | Teal phone and envelope clip-art icons (Pixabay) | No: stock clip art; replaced by drawn icons |

**There is not one real photo of Home Haven's work, crew or vehicles on the live site.** All alt texts are empty. The "real photos only" rule cannot be met until the client sends photos (finished roofs, siding, windows, decks, bathrooms, the two brothers, a truck or yard sign). Until then the options are: (a) build with the current AI pictures as clearly marked placeholders, or (b) build photo-free sections (type, rules and the logo) and add photos when they arrive.

## 5. Forms

Two Squarespace forms. Neither has an address field, so address suggestions are only needed if TTR wants a project address added. Neither shows an SMS consent line (the Squarespace SMS setting is on, but no consent text is rendered), so there is no live consent wording to copy; any consent line would be new words.

**Home page form** (next to "Get Your Free Estimate Today!"), button "Send":

| Field | Required | Options |
|---|---|---|
| First Name, Last Name | yes | |
| Email | yes | |
| Phone | yes | |
| Service | yes | Roofing · Gutters · Siding · Bathroom · Deck · Other |
| Message | no | |

**Contact form** (same form on About, every service page and Contact), button "Submit", success message "Thank you!", Squarespace captcha on:

| Field | Required | Options |
|---|---|---|
| First Name, Last Name | yes | |
| Email | yes | |
| Phone | yes | |
| What services are you interested in? | yes | Roofing · Siding · Gutters · Decking · Shower and Bath · Other (checkboxes) |
| Project start date | no | date |
| Project Details | no | text box |

Note: both forms offer "Gutters", which has no page, and neither offers "Windows", which does.

## 6. Words

All live text was captured per page (headings, paragraphs, lists, the 11 FAQ questions and answers, buttons). Total is small: about 3,300 words across 9 real pages. Service pages share one pattern: intro, signs or design, process (numbered steps), options or benefits, "Why Choose Home Haven Roofing and Restoration?" list, closing line, then "Get Your Free … Estimate Today!" with the form.

The live FAQ contains "Are you licensed and insured? Yes, … fully licensed and insured." These are live words and stay; no new "licensed" claims are added.

## 7. Open questions

1. Photos: can the client send real ones? Which option (a or b above) until then?
2. Store and cart addresses: 301 to the roof page, or keep?
3. SMS consent line: there is none live. Add one (new words needing approval) or leave it out?
4. Form fields: keep the contact form's fields as live (name, email, phone, services, project start date, project details)?
5. Hosting: the domain is on Squarespace today. Which Vercel project and Sanity project will this repo use?
