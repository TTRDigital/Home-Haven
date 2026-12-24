import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// The route as the site runs it: "@/" is the project's folder, and "server-only" refuses to load outside the site's server
registerHooks({
  resolve(name, ctx, next) {
    if (name === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    const path = name.startsWith("@/") ? new URL(`../${name.slice(2)}`, import.meta.url).href : name;
    for (const end of ["", ".ts"]) try { return next(path + end, ctx); } catch { /* the next ending */ }
    return next(`${path}.js`, ctx);
  },
});
const { POST } = await import("../app/api/lead/route.ts");

const fields = { first_name: "Pat", last_name: "Example", email: "pat@example.com", phone: "(555) 010-0199", address: "1 Main St", services: "Roofing" };

async function send(t: test.TestContext, body: object) {
  Object.assign(process.env, { GHL_WEBHOOK_URL: "https://crm.example/in", NEXT_PUBLIC_TTR_SITE_KEY: "", RESEND_API_KEY: "", RECAPTCHA_SECRET_KEY: "" });
  const out = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  const res = await POST(new Request("https://www.homehavenct.com/api/lead", { method: "POST", body: JSON.stringify({ formKey: "quote", fields, elapsed: 9000, website: "", ...body }) }) as never);
  const json = await res.json();
  out.mock.restore();
  return { status: res.status, ...json, sends: out.mock.callCount() };
}

test("a request goes out and is thanked", async (t) => {
  const r = await send(t, {});
  assert.equal(r.ok, true);
  assert.equal(r.sends, 1);
});

test("nobody is thanked for a request that a spam check stopped, and the answer doesn't say which check", async (t) => {
  const quick = await send(t, { elapsed: 800 }), trap = await send(t, { website: "http://spam.example" });
  assert.equal(quick.ok, false);
  assert.equal(quick.sends, 0);
  assert.match(quick.message, /not been sent yet.*try again.*\(203\) 507-3686/);
  assert.deepEqual(trap, quick);
});
