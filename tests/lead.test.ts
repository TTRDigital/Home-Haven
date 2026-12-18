import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ghlPayload, ttrOsPayload, isTestLead } from "../lib/lead-payload.ts";
import { cleanAttribution } from "../lib/attribution.ts";
import { QUOTE_FORM } from "../lib/forms.ts";

const lead = {
  form: "Contact Form",
  tag: undefined,
  page: "https://www.homehavenct.com/siding",
  fields: { "First Name": "TTR TEST", "Last Name": "Delete", Phone: "(555) 010-0199", Email: "test@example.com", "What services are you interested in?": "Roofing, Siding", "Project Details": "New roof" },
  attribution: cleanAttribution({ landing_url: "https://www.homehavenct.com/?utm_source=google&gclid=abc", referrer: "https://www.google.com/", utm_source: "google", utm_medium: "cpc", gclid: "abc", evil: "x" }),
};

test("GHL payload joins first and last name and maps the contact, services, page and ad codes", () => {
  const p = ghlPayload(lead, new Date("2026-12-09T00:00:00Z"));
  assert.equal(p.name, "TTR TEST Delete");
  assert.equal(p.first_name, "TTR");
  assert.equal(p.phone, "+15550100199");
  assert.equal(p.email, "test@example.com");
  assert.equal(p.service_needed, "Roofing, Siding");
  assert.equal(p.message, "New roof");
  assert.equal(p.page_url, "https://www.homehavenct.com/siding");
  assert.equal(p.utm_source, "google");
  assert.equal(p.gclid, "abc");
  assert.ok(p.test);
  assert.deepEqual(p.tags, ["website-lead", "ttr-test"]);
});

test("TTR OS copy is marked TEST, carries the landing address and keeps the names out of the message", () => {
  const q = ttrOsPayload(lead, "KEY");
  assert.equal(q.get("k"), "KEY");
  assert.equal(q.get("p"), "/siding");
  assert.equal(q.get("u"), "https://www.homehavenct.com/?utm_source=google&gclid=abc");
  assert.equal(q.get("f_name"), "TTR TEST Delete");
  assert.equal(q.get("f_test"), "1");
  assert.match(q.get("f_message") || "", /^TEST \| Contact Form \| What services are you interested in\?: Roofing, Siding/);
  assert.doesNotMatch(q.get("f_message") || "", /First Name|Last Name/);
});

test("a real lead is not tagged as a test", () => {
  assert.equal(isTestLead("Jane Smith"), false);
  const real = { ...lead, fields: { ...lead.fields, "First Name": "Jane", "Last Name": "Smith" } };
  assert.deepEqual(ghlPayload(real).tags, ["website-lead"]);
  assert.equal(ttrOsPayload(real, "K").get("f_test"), null);
});

test("unknown attribution keys are dropped", () => {
  assert.equal((lead.attribution as Record<string, string>).evil, undefined);
});

test("no webhook address, key or token is kept in the code", () => {
  for (const f of ["lib/lead.ts", "lib/lead-payload.ts", "app/api/lead/route.ts", "scripts/seed.ts", "sanity/env.ts"]) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(src, /hooks\/[A-Za-z0-9]+\/webhook-trigger/, f);
    assert.doesNotMatch(src, /\bsk[A-Za-z0-9]{40,}/, f);
  }
});

test("the form is the estimate form from the copy, field for field", () => {
  assert.deepEqual(QUOTE_FORM.fields.map((f) => `${f.label}${f.required ? "*" : ""}`), ["First name*", "Last name*", "Phone*", "Email*", "Town or ZIP code*", "What do you need help with?*", "When would you like to start?", "Project details", "Call and text consent"]);
  assert.deepEqual(QUOTE_FORM.fields.find((f) => f.type === "checks")!.options, ["Roof replacement", "Roof repair", "Storm damage", "Siding", "Windows", "Decks", "Bath and shower", "Fire or water damage", "Other"]);
  assert.equal(QUOTE_FORM.button, "Get My Free Estimate");
  assert.equal(QUOTE_FORM.name, "Contact Form", "the CRM may sort leads by the form's name");
});

test("the call and text consent box is optional, unticked and links the privacy policy and terms", () => {
  const box = QUOTE_FORM.fields.filter((f) => f.type === "acceptance");
  assert.equal(box.length, 1);
  assert.ok(!box[0].required);
  assert.match(box[0].text || "", /not a condition of any purchase/);
  assert.match(box[0].text || "", /\(\/privacy-policy\)[\s\S]*\(\/terms\)/);
});

test("the new form's fields reach the CRM: services, town or ZIP, details and an unticked consent", () => {
  const p = ghlPayload({ form: "Contact Form", page: "https://www.homehavenct.com/free-estimate", fields: { "First name": "Jane", "Last name": "Smith", Phone: "203-555-0100", Email: "j@example.com", "Town or ZIP code": "06518", "What do you need help with?": "Roof repair, Windows", "Project details": "Leak by the chimney" } });
  assert.equal(p.name, "Jane Smith");
  assert.equal(p.service_needed, "Roof repair, Windows");
  assert.equal(p.postal_code, "06518");
  assert.equal(p.message, "Leak by the chimney");
  assert.equal(p.sms_consent, "no");
});
