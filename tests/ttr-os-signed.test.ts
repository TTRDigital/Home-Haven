import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, timingSafeEqual } from "node:crypto";
import { answerOf, formSecret, MAX_BODY, prepareSend, readAnswer, signedBody } from "../lib/ttr-os-signed.ts";

const SECRET = "a".repeat(64);
const BASE = () => new URLSearchParams({ k: "SITEKEY", p: "/contact-5", r: "", u: "https://example.com/?utm_source=google", f_name: "Pat Example", f_email: "pat@example.com" });
const HEADERS = { "content-type": "application/x-www-form-urlencoded", origin: "https://example.com" };

/** TTR OS's own check, as in the tests of TTR's other sites, so a change on this side shows here. */
function ttrOsAccepts(raw: string, sig: string | undefined, secret: string, ts: string | null, now: number): boolean {
  if (!sig || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const t = Number(ts);
  if (!Number.isFinite(t) || Math.abs(now - t) > 5 * 60_000) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(raw, "utf8").digest(), Buffer.from(sig, "hex"));
}

test("no form secret: the send is exactly as before (same body, no signature header)", () => {
  const base = BASE();
  const s = prepareSend(base, HEADERS, "203.0.113.7", {});
  assert.equal(s.signed, false);
  assert.equal(s.body, base);
  assert.deepEqual(s.headers, HEADERS);
  assert.equal(formSecret({ TTR_FORM_SECRET: "   " }), "");
});

test("with the form secret: TTR OS's own check accepts the signature, and the visitor's address and the time go along", () => {
  const now = 1_765_000_000_000;
  const s = prepareSend(BASE(), HEADERS, "203.0.113.7, 10.0.0.1", { TTR_FORM_SECRET: ` ${SECRET} ` }, now);
  assert.equal(s.signed, true);
  const raw = s.body as string;
  const p = new URLSearchParams(raw);
  assert.equal(p.get("k"), "SITEKEY");
  assert.equal(p.get("f_email"), "pat@example.com");
  assert.equal(p.get("ttr_bot"), "unknown");
  assert.equal(p.get("ttr_ip"), "203.0.113.7");
  assert.equal(p.get("ttr_ts"), String(now));
  assert.equal(p.get("ttr_hp"), null, "the site's own honeypot check stands");
  assert.equal(p.get("ttr_ms"), null, "the site's own timing check stands");
  assert.equal(s.headers.origin, "https://example.com");
  const sig = s.headers["x-ttr-signature"];
  assert.ok(ttrOsAccepts(raw, sig, SECRET, p.get("ttr_ts"), now + 1000));
  assert.ok(!ttrOsAccepts(raw, sig, "b".repeat(64), p.get("ttr_ts"), now), "another secret fails");
  assert.ok(!ttrOsAccepts(`${raw}&f_x=1`, sig, SECRET, p.get("ttr_ts"), now), "a changed body fails");
});

test("a very long message still fits what TTR OS reads, so the signature holds", () => {
  const now = Date.now();
  for (const long of ["x".repeat(30_000), "\u6f22".repeat(20_000)]) {
    const base = BASE();
    base.set("f_message", long);
    base.set("f_other", long);
    const s = prepareSend(base, HEADERS, "203.0.113.7", { TTR_FORM_SECRET: SECRET }, now);
    const raw = s.body as string;
    assert.ok(raw.length <= MAX_BODY, `body is ${raw.length} characters`);
    assert.ok(ttrOsAccepts(raw.slice(0, MAX_BODY), s.headers["x-ttr-signature"], SECRET, String(now), now));
    assert.ok(new URLSearchParams(raw).get("f_message"));
    assert.equal(new URLSearchParams(raw).get("f_email"), "pat@example.com");
  }
  assert.equal(new URLSearchParams(signedBody(BASE(), "1.1.1.1", now)).get("f_name"), "Pat Example");
});

test("unsigned: any 2xx counts, as before (an empty OK can't say more)", () => {
  assert.equal(readAnswer(204, null, false).delivered, true);
  assert.deepEqual(readAnswer(503, null, false), { delivered: false, retry: true });
});

test("signed: only ok=true is delivered; a refusal, a wrong secret or an empty OK is not", () => {
  assert.deepEqual(readAnswer(200, { ok: true, outcome: "lead", reason: null }, true), { delivered: true, retry: false });
  assert.equal(readAnswer(200, { ok: true, outcome: "not_customer", reason: null }, true).delivered, true);
  assert.deepEqual(readAnswer(200, { ok: false, outcome: "refused", reason: "rate_limit" }, true), { delivered: false, retry: false, why: "outcome refused, reason rate_limit" });
  assert.deepEqual(readAnswer(401, { ok: false, outcome: "refused", reason: "signature" }, true), { delivered: false, retry: false, why: "outcome refused, reason signature" });
  assert.deepEqual(readAnswer(204, null, true), { delivered: false, retry: false });
  assert.deepEqual(readAnswer(500, null, true), { delivered: false, retry: true });
  assert.equal(readAnswer(200, { ok: false, reason: "pat@example.com" }, true).why, undefined, "nothing a visitor typed reaches the log");
});

test("answerOf reads the JSON body of a signed send only", async () => {
  assert.equal((await answerOf(Response.json({ ok: true, outcome: "lead" }), true)).delivered, true);
  assert.equal((await answerOf(new Response("oops"), true)).delivered, false);
  assert.equal((await answerOf(new Response(null, { status: 204 }), false)).delivered, true);
});
