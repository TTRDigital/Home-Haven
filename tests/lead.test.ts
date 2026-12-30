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

test("the form is the live contact form, field for field, with no SMS consent line", () => {
  assert.deepEqual(QUOTE_FORM.fields.map((f) => `${f.label}${f.required ? "*" : ""}`), ["First Name*", "Last Name*", "Email*", "Phone*", "Full address*", "What services are you interested in?*", "Repair or replacement?", "Project start date", "Project Details"]);
  assert.deepEqual(QUOTE_FORM.fields.find((f) => f.type === "checks")!.options, ["Roofing", "Siding", "Windows", "Gutters", "Decking", "Shower and Bath", "Kitchens", "Other"]);
  assert.equal(QUOTE_FORM.button, "Submit");
  assert.equal(QUOTE_FORM.success, "Thank you!");
  assert.ok(!QUOTE_FORM.fields.some((f) => f.type === "acceptance"));
});
