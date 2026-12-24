import test from "node:test";
import assert from "node:assert/strict";
import { EARLY_FORM_SCRIPT, HELD, LATE_MS, MIN_FILL_MS, takeOverForm } from "../lib/early-form.ts";

const LATE = "Please call us.";

/** A form as small as it can be: a text box, a tick box, one line under the button. */
function makeForm(ours: boolean, press: (f: unknown) => void) {
  const elements = [{ name: "first_name", type: "text", value: "" }, { name: "services", type: "checkbox", value: "Roofing", checked: false }];
  const note = { textContent: "", shown: 0, scrollIntoView: () => note.shown++ };
  const form = { elements, note, isConnected: true, hasAttribute: () => ours, getAttribute: () => LATE, querySelector: (q: string) => (q === "[data-early-note]" ? note : { click: () => press(form) }) };
  return form;
}

/** The script with a page that has one such form. `opened` = ms since the page opened. */
function page(t: test.TestContext, { opened = 60_000, ours = true } = {}) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(performance, "now", () => opened);
  const on: Record<string, (e: unknown) => void> = {};
  const sent: string[] = [];
  const pressOn = (f: ReturnType<typeof makeForm>) => {
    let stopped = false;
    on.submit({ target: f, preventDefault: () => (stopped = true), stopImmediatePropagation() {} });
    if (!stopped) sent.push(`${f.elements[0].value} ${f.elements[1].checked}`); // on to the form's own handler
  };
  let form = makeForm(ours, pressOn as (f: unknown) => void);
  const window = {};
  Object.assign(globalThis, { window });
  new Function("window", "document", EARLY_FORM_SCRIPT)(window, { addEventListener: (type: string, f: (e: unknown) => void) => (on[type] = f) });
  return {
    get note() { return form.note; },
    press: () => pressOn(form),
    type(value: string) { form.elements[0].value = value; form.elements[1].checked = true; on.input({ target: { form } }); },
    /** React draws the page anew: the form that was there is gone, an empty one takes its place. */
    redraw() { form.isConnected = false; form = makeForm(ours, pressOn as (f: unknown) => void); },
    words: () => form.elements[0].value,
    ready: () => takeOverForm(form as unknown as HTMLFormElement),
    sent: () => sent.length,
    last: () => sent.at(-1),
    shown: () => form.note.shown,
  };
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

test("a page drawn anew keeps the words, and a held press is sent once with them", (t) => {
  const p = page(t, { opened: 1000 });
  p.type("Pat");
  p.press();
  p.redraw();
  assert.equal(p.words(), "");
  assert.equal(p.ready(), true);
  assert.equal(p.words(), "Pat");
  assert.equal(p.note.textContent, HELD);
  p.press(); // impatient: still one request
  t.mock.timers.tick(MIN_FILL_MS - 1000);
  assert.equal(p.sent(), 1);
  assert.equal(p.last(), "Pat true");
  assert.equal(p.note.textContent, "");
  t.mock.timers.tick(LATE_MS);
  assert.equal(p.note.textContent, "");
  assert.equal(p.sent(), 1);
});

test("a page drawn anew before Submit was pressed keeps the words and sends nothing", (t) => {
  const p = page(t);
  p.type("Pat");
  p.redraw();
  assert.equal(p.ready(), true);
  t.mock.timers.tick(LATE_MS);
  assert.equal(p.words(), "Pat");
  assert.equal(p.sent(), 0);
});

test("a form that was sent leaves nothing behind for the next page's form", (t) => {
  for (const redrawn of [false, true]) {
    const p = page(t);
    p.type("Pat");
    p.press();
    if (redrawn) p.redraw();
    p.ready();
    p.press();
    t.mock.timers.tick(0);
    p.type("Pat again");
    assert.equal(p.sent(), 1);
    p.redraw(); // the visitor follows a link to a page with a form of its own
    assert.equal(p.ready(), false);
    t.mock.timers.tick(LATE_MS);
    assert.equal(p.words(), "");
    assert.equal(p.sent(), 1);
    t.mock.reset(); t.mock.timers.reset();
  }
});
