/**
 * A press on Submit before the page's scripts have loaded used to be the browser's own: the page opened again with
 * the visitor's name, email, phone and address in its address, and nothing was sent. This tiny inline script (in the
 * page HTML, so it runs at once) holds such a press and says so under the button, on the screen. Once the form is
 * ready, LeadForm calls takeOverForm, which sends the request as if the button was pressed then. After 15 seconds of
 * waiting the line under the button asks the visitor to call (the form's data-late): the scripts may never come.
 *
 * A page that was changed before its scripts came (a browser's translator does that) is drawn anew by React, with an
 * empty form. The script therefore remembers the form that was typed in, and takeOverForm moves the words, and a held
 * press, to the new one.
 */

/** Forms sent faster than this are bots (people need several seconds). The server stops them: app/api/lead/route.ts. */
export const MIN_FILL_MS = 2500;
export const HELD = "Sending your request. Please keep this page open.";
export const LATE_MS = 15000;

/** The script and takeOverForm keep their notes on the form itself: `live` = React handles it, `held` = a press waits. */
type EarlyForm = HTMLFormElement & { live?: boolean; held?: number };
/** The form that was typed in or sent before the scripts came. */
type Win = Window & { __earlyForm?: EarlyForm };

export const EARLY_FORM_SCRIPT = `(function(){function early(e){var f=e.target.form||e.target;return !f.live&&f.hasAttribute("data-late")&&(window.__earlyForm=f)}document.addEventListener("input",early,true);document.addEventListener("submit",function(e){var f=early(e);if(!f)return;e.preventDefault();e.stopImmediatePropagation();if(f.held)return;var n=f.querySelector("[data-early-note]");n.textContent=${JSON.stringify(HELD)};n.scrollIntoView({block:"center"});f.held=setTimeout(function(){n.textContent=f.getAttribute("data-late")},${LATE_MS});},true);})();`;

/** Copies what was typed. Both are the same form, drawn twice. */
function moveWords(from: HTMLFormElement, to: HTMLFormElement) {
  const boxes = [...to.elements] as HTMLInputElement[];
  ([...from.elements] as HTMLInputElement[]).forEach((old, i) => {
    if (boxes[i]?.name !== old.name) return;
    if (old.type === "checkbox") boxes[i].checked = old.checked;
    else boxes[i].value = old.value;
  });
}

/**
 * Called once React handles the form: from now on a press is its own, and one that came before is sent now.
 * Returns whether the visitor had used the form before, so has been here since the page opened.
 */
export function takeOverForm(form: EarlyForm): boolean {
  const w = window as Win;
  const ready = () => {
    form.live = true;
    if (w.__earlyForm === form) delete w.__earlyForm;
  };
  const note = form.querySelector("[data-early-note]")!;
  const old = w.__earlyForm;
  let used = old === form;
  if (old && !old.isConnected) {
    used = true;
    delete w.__earlyForm;
    moveWords(old, form);
    if (old.held) {
      clearTimeout(old.held);
      form.held = old.held; // a second press is held too
      note.textContent = HELD;
      note.scrollIntoView({ block: "center" });
    }
  }
  if (!form.held) {
    ready();
    return used;
  }
  // The server would take a press this soon after the page opened for a bot's
  setTimeout(() => {
    clearTimeout(form.held);
    note.textContent = "";
    ready();
    form.querySelector<HTMLButtonElement>("[type=submit]")!.click();
  }, Math.max(0, MIN_FILL_MS - performance.now()));
  return used;
}
