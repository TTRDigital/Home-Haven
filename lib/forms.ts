import type { FormDef } from "./types";

/**
 * The live site's contact form (same labels, same button, same thank-you line) with TTR's additions:
 * the full address, repair or replacement, and Windows and Kitchens among the services.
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
    { id: "address", type: "text", label: "Full address", required: true },
    { id: "services", type: "checks", label: "What services are you interested in?", required: true, options: ["Roofing", "Siding", "Windows", "Gutters", "Decking", "Shower and Bath", "Kitchens", "Other"] },
    { id: "job_type", type: "select", label: "Repair or replacement?", options: ["Repair", "Replacement"] },
    { id: "start_date", type: "date", label: "Project start date" },
    { id: "details", type: "textarea", label: "Project Details" },
  ],
};

/** The short form in the fourth version's home banner: who, how to reach them, where and what. The full form is at the foot of every page. */
export const QUICK_FORM: FormDef = {
  ...QUOTE_FORM,
  formKey: "quick",
  name: "Banner Form",
  fields: QUOTE_FORM.fields.filter((f) => ["first_name", "last_name", "phone", "email", "address", "services"].includes(f.id)),
};
