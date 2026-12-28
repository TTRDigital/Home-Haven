import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// lib/lead.ts imports "server-only", which refuses to load outside the site's server
registerHooks({ resolve: (name, ctx, next) => (name === "server-only" ? { url: "data:text/javascript,", shortCircuit: true } : next(name, ctx)) });
const { deliverLead } = await import("../lib/lead.ts");

const CRM = "https://crm.example/hooks/abc/webhook-trigger/PRIVATE", TTR_OS = "https://os.example";
const lead = { form: "Contact Form", page: "https://www.homehavenct.com/", fields: { "First Name": "Pat", "Last Name": "Example", Phone: "(555) 010-0199", Email: "pat@example.com" }, ip: "203.0.113.7" };
const kept = () => Response.json({ ok: true, outcome: "lead", reason: null });
const refused = () => Response.json({ ok: false, outcome: "refused", reason: "signature" }, { status: 401 });
const empty = () => new Response(null, { status: 204 });
const down = () => new Response("down", { status: 500 });
const unreachable = () => { throw new TypeError("fetch failed"); };

/** One delivery against stand-ins. `crm` or `ttrOs` left out: that destination is not set up. */
async function deliver(t: test.TestContext, { crm, ttrOs, secret = "a-form-secret" }: { crm?: () => Response; ttrOs?: () => Response; secret?: string }) {
  const env = { GHL_WEBHOOK_URL: crm && CRM, NEXT_PUBLIC_TTR_SITE_KEY: ttrOs && "KEY", NEXT_PUBLIC_TTR_OS_URL: TTR_OS, TTR_FORM_SECRET: secret, RESEND_API_KEY: "", LEAD_EMAIL_TO: "" };
  for (const [k, v] of Object.entries(env)) process.env[k] = v || "";
  const sends: { url: string; signature: string | null }[] = [], log: string[] = [];
  t.mock.method(globalThis, "setTimeout", (go: () => void) => queueMicrotask(go));
  for (const level of ["error", "warn"] as const) t.mock.method(console, level, (...a: unknown[]) => void log.push(a.map(String).join(" ")));
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    sends.push({ url, signature: new Headers(init.headers).get("x-ttr-signature") });
    return url === CRM ? crm!() : ttrOs!();
  });
  const delivered = await deliverLead(lead);
  t.mock.restoreAll();
  assert.doesNotMatch(log.join("\n"), /PRIVATE|a-form-secret|pat@|0199/, "no secret and nothing about the visitor in the log");
  return { delivered, sends, log: log.join("\n") };
}

test("the visitor is thanked when either destination kept the request", async (t) => {
  for (const [crm, ttrOs] of [[empty, kept], [empty, refused], [empty, unreachable], [down, kept], [unreachable, kept], [undefined, kept]])
    assert.equal((await deliver(t, { crm, ttrOs })).delivered, true, `${crm?.name} / ${ttrOs?.name}`);
});

test("with the form secret, nobody is thanked when neither kept it: refused, an empty OK, down or unreachable", async (t) => {
  for (const ttrOs of [refused, empty, down, unreachable])
    for (const crm of [undefined, down, unreachable])
      assert.equal((await deliver(t, { crm, ttrOs })).delivered, false, `${crm?.name} / ${ttrOs.name}`);
});

test("a refusal is sent once and named in the log; a fault gets one more try", async (t) => {
  const no = await deliver(t, { ttrOs: refused });
  assert.equal(no.sends.length, 1);
  assert.match(no.sends[0].signature || "", /^[0-9a-f]{64}$/);
  assert.match(no.log, /os\.example\/api\/site\/form answered 401 \(outcome refused, reason signature\)/);
  assert.equal((await deliver(t, { ttrOs: down })).sends.length, 2);
});

test("without the form secret the request still goes out, unsigned, an empty OK counts, and the log says what that is worth", async (t) => {
  const r = await deliver(t, { ttrOs: empty, secret: "" });
  assert.equal(r.delivered, true);
  assert.deepEqual(r.sends, [{ url: `${TTR_OS}/api/site/form`, signature: null }]);
  assert.match(r.log, /TTR_FORM_SECRET is not set/);
});

test("a form secret pasted with quotes or spaces signs the same", async (t) => {
  const sign = async (secret: string) => {
    t.mock.method(Date, "now", () => 1_765_000_000_000); // the signature covers the time
    return (await deliver(t, { ttrOs: kept, secret })).sends[0].signature;
  };
  assert.equal(await sign(' "a-form-secret" '), await sign("a-form-secret"));
});
