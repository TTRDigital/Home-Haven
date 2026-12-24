import test from "node:test";
import assert from "node:assert/strict";
import { EARLY_FORM_SCRIPT, HELD, LATE_MS, MIN_FILL_MS, takeOverForm } from "../lib/early-form.ts";

const LATE = "Please call us.";

/** The script with a page as small as it can be: one form, one button, one line under it. `opened` = ms since the page opened. */
function page(t: test.TestContext, { opened = 60_000, ours = true } = {}) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(performance, "now", () => opened);
  let onSubmit: (e: unknown) => void = () => {};
  let shown = 0;
  const note = { textContent: "", scrollIntoView: () => shown++ };
  let sent = 0;
  const press = () => {
    let stopped = false;
    onSubmit({ target: form, preventDefault: () => (stopped = true), stopImmediatePropagation() {} });
    if (!stopped) sent++; // on to the form's own handler
  };
  const form = { hasAttribute: () => ours, getAttribute: () => LATE, querySelector: (q: string) => (q === "[data-early-note]" ? note : { click: press }) };
  new Function("document", EARLY_FORM_SCRIPT)({ addEventListener: (_: string, f: typeof onSubmit) => (onSubmit = f) });
  return { note, press, ready: () => takeOverForm(form as unknown as HTMLFormElement), sent: () => sent, shown: () => shown };
}

test("a press before the form is ready is held, and sent once when it is", (t) => {
  const p = page(t);
  p.press();
  p.press();
  assert.equal(p.note.textContent, HELD);
  assert.equal(p.shown(), 1);
  assert.equal(p.sent(), 0);
  p.ready();
  t.mock.timers.tick(0);
  assert.equal(p.sent(), 1);
  t.mock.timers.tick(LATE_MS);
  assert.equal(p.note.textContent, "");
  assert.equal(p.sent(), 1);
  p.press();
  assert.equal(p.sent(), 2);
});

test("a visitor who waits too long reads the phone number, and the request still goes out", (t) => {
  const p = page(t);
  p.press();
  t.mock.timers.tick(LATE_MS);
  assert.equal(p.note.textContent, LATE);
  p.ready();
  t.mock.timers.tick(0);
  assert.equal(p.sent(), 1);
  assert.equal(p.note.textContent, "");
});

test("a held press is not sent so soon that the server takes it for a bot's", (t) => {
  const p = page(t, { opened: 1000 });
  p.press();
  p.ready();
  t.mock.timers.tick(MIN_FILL_MS - 1001);
  p.press();
  assert.equal(p.sent(), 0);
  t.mock.timers.tick(1);
  assert.equal(p.sent(), 1);
});

test("without an early press nothing is sent, and the next press is the form's own", (t) => {
  const p = page(t);
  p.ready();
  t.mock.timers.tick(LATE_MS);
  assert.equal(p.sent(), 0);
  p.press();
  assert.equal(p.sent(), 1);
});

test("other forms are left alone", (t) => {
  const p = page(t, { ours: false });
  p.press();
  assert.equal(p.sent(), 1);
});
