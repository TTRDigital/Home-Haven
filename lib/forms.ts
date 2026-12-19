import type { FormDef } from "./types";

/**
 * The estimate form, on /free-estimate, at the foot of every page and in the pop-up, worded as in
 * TTR's checked copy for the new site. Its name ("Contact Form") and key stay as they were, since the
 * CRM may sort leads by them. The copy's photo upload is left out: this form does not take files.
 *
 * The call and text consent box is optional and unticked, and the form sends without it. Its
 * wording is a draft for Home Haven to approve; it must match the privacy policy, the terms and what
 * TTR registers for Home Haven's texting, and no texts go out before that registration is approved.
 */
export const QUOTE_FORM: FormDef = {
  formKey: "quote",
  name: "Contact Form",
  redirect: "",
  success: "Thanks, we've got your request. We'll get back to you within 24 hours. If it's urgent, call (203) 507-3686.",
  button: "Get My Free Estimate",
  note: "[Suggested line, for Home Haven to keep or drop: Sales and marketing offers: please don't use this form.]",
  fields: [
    { id: "first_name", type: "text", label: "First name", required: true },
    { id: "last_name", type: "text", label: "Last name", required: true },
    { id: "phone", type: "tel", label: "Phone", required: true },
    { id: "email", type: "email", label: "Email", required: true },
    { id: "town", type: "text", label: "Town or ZIP code", required: true },
    { id: "services", type: "checks", label: "What do you need help with?", required: true, options: ["Roof replacement", "Roof repair", "Storm damage", "Siding", "Windows", "Decks", "Bath and shower", "Fire or water damage", "Other"] },
    { id: "start_date", type: "date", label: "When would you like to start?" },
    { id: "details", type: "textarea", label: "Project details" },
    {
      id: "sms_consent",
      type: "acceptance",
      label: "Call and text consent",
      text: "Yes, Home Haven Roofing and Restoration may call and text me about my estimate request at the number I gave, including automated and AI-assisted calls and texts. Consent is not a condition of any purchase. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. See our [Privacy Policy](/privacy-policy) and [Terms](/terms). [Draft wording, for Home Haven to approve; it must match what TTR registers for their texting.]",
    },
  ],
};
