import { EMAILS, page } from "./build.ts";

/**
 * Draft wording for Home Haven, and ideally their lawyer, to approve whole: every line is a promise
 * they make by publishing it. Kept out of search (noindex, not in the sitemap) but public, because
 * the texting registration links them. Their texting lines must match the wording TTR registers and
 * the way people agree to texts: the form (lib/forms.ts) has no consent box, so that is a placeholder.
 */
const NOINDEX = "noindex, nofollow";

export const privacy = page({
  id: "privacy-policy",
  title: "Privacy Policy",
  path: "/privacy-policy",
  seo: {
    title: "Privacy Policy | Home Haven Roofing and Restoration",
    description: "How Home Haven Roofing and Restoration collects, uses and protects the information you share through our website and texts.",
    robots: NOINDEX,
  },
  body: `
# Privacy Policy

Effective [date]. This policy explains what information Home Haven Roofing and Restoration (Home Haven Roofing and Home Improvements LLC) collects through homehavenct.com and through calls and texts about your request, how we use it, and the choices you have.

## What we collect

* What you put in our form: your name, email, phone number and full address, the work you need, when you'd like to start and your project details.
* What you tell us by phone, text or email.
* How you use our website: the pages you visit, the device and browser you use, your rough location, and whether a visit led to a call or a form. We and the services we use for this (Google Analytics, Google Tag Manager and Google Ads) collect it with cookies and similar tools.
* Calls to our phone numbers, which are tracked and may be answered by an AI phone assistant. We keep a record of each call, and when a call is recorded or transcribed, you're told at the start of the call. [Home Haven's lawyer to confirm the recording notice the AI caller gives, since Connecticut requires every party to know a call is recorded, item 39.]

## How we use it

* To answer your request, schedule your estimate, prepare it and, if you hire us, do the work.
* If you agree to it, to call and text you about your estimate request, including with automated and AI-assisted calls and texts. [How people agree: the form has no call and text consent box today, item 39.]
* To keep our records, improve our website and meet our legal obligations.

## Texting

Message frequency varies. Message and data rates may apply. Reply STOP to any text to stop receiving texts, and HELP for help, or call us at [(203) 507-3686](tel:+12035073686). Mobile information will not be shared with third parties or affiliates for marketing or promotional purposes. Text messaging opt-in data and consent will not be shared with any third parties.

## Who we share it with

We don't sell your personal information. [Home Haven's lawyer to confirm this line next to the Google Ads tags, item 39.] We share it only:

* with companies that run our website, analytics, advertising, forms, phone, texting and customer records for us, and only so they can do that work;
* with your insurance company, when you ask us to work with them on a claim;
* when the law requires it.

## How long we keep it

[How long Home Haven keeps estimate requests and customer records, item 39.]

## Your choices

You can stop texts at any time by replying STOP, and ask us to stop calling. You can ask us what information we hold about you, or ask us to correct or delete it, by calling [(203) 507-3686](tel:+12035073686) or emailing ${EMAILS}. [Any rights under Connecticut's data privacy law, if it applies to Home Haven: their lawyer to say, item 39.]

## Children

This website is meant for adults. We don't knowingly collect information from children under 13.

## Keeping it safe

We take reasonable steps to protect your information. No website or messaging system is perfectly secure.

## Changes to this policy

If we change this policy, we'll post the new version here with a new effective date.

## Contact us

Home Haven Roofing and Restoration, [mailing address, item 12] · [(203) 507-3686](tel:+12035073686) · ${EMAILS}
`,
});

export const terms = page({
  id: "terms",
  title: "Terms of Use",
  path: "/terms",
  seo: {
    title: "Terms of Use | Home Haven Roofing and Restoration",
    description: "The terms for using the Home Haven Roofing and Restoration website and our text messages about estimate requests, including STOP and HELP.",
    robots: NOINDEX,
  },
  body: `
# Terms of Use

Effective [date]. These terms cover your use of homehavenct.com and of our text messages. By using the site, you agree to them.

## Information on this site

What's on this site is general information about our services. It isn't a quote and doesn't commit you or us to anything. Prices, timelines and the scope of any job are set in your estimate, and work is agreed in a separate written contract [confirm, item 38].

## Text messages

* **Program:** [program name, item 39, for example "Home Haven Roofing and Restoration estimate updates"].
* **What you'll get:** calls and texts about your estimate request, including automated and AI-assisted calls and texts, only if you agreed to them. [How people agree: the form has no call and text consent box today, item 39.]
* **Consent isn't required to buy anything** from us.
* **How often:** message frequency varies.
* **Cost:** message and data rates may apply.
* **To stop:** reply STOP to any text. We'll send one text confirming you're unsubscribed, and no more after that.
* **For help:** reply HELP, or call [(203) 507-3686](tel:+12035073686).
* Carriers are not liable for delayed or undelivered messages.
* How we handle your number and messages is in our [Privacy Policy](/privacy-policy).

## Our content

The words, photos and logo on this site belong to Home Haven Roofing and Restoration. Photos of customers' homes are shown with their permission. Please don't copy them without asking.

## No guarantees about the site

We work to keep this site accurate and available, but we don't guarantee that it's always error-free or online. [Limitation of liability wording, if Home Haven's lawyer wants it, item 39.]

## Governing law

These terms are governed by the laws of the State of Connecticut. [Confirm, item 39.]

## Changes

We may update these terms and will post the new version here with a new effective date.

## Contact us

Home Haven Roofing and Restoration, [mailing address, item 12] · [(203) 507-3686](tel:+12035073686) · ${EMAILS}
`,
});
