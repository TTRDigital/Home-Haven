import type { FormDef } from "./types";

/**
 * The live site's contact form, field for field (same labels, same choices, same button, same
 * thank-you line). The home page's shorter form asked for the same things; every page now uses this one.
 * No SMS consent line: the live form has none.
 */
export const QUOTE_FORM: FormDef = {
  formKey: "quote",
  name: "Contact Form",
  redirect: "",
  success: "Thank you!",
  button: "Submit",
  fields: [
    { id: "first_name", type: "text", label: "First Name", required: true },
    { id: "last_name", type: "text", label: "Last Name", required: true },
    { id: "email", type: "email", label: "Email", required: true },
    { id: "phone", type: "tel", label: "Phone", required: true },
    { id: "services", type: "checks", label: "What services are you interested in?", required: true, options: ["Roofing", "Siding", "Gutters", "Decking", "Shower and Bath", "Other"] },
    { id: "start_date", type: "date", label: "Project start date" },
    { id: "details", type: "textarea", label: "Project Details" },
  ],
};
