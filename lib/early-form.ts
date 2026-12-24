/**
 * A press on Submit before the page's scripts have loaded used to be the browser's own: the page opened again with
 * the visitor's name, email, phone and address in its address, and nothing was sent. This tiny inline script (in the
 * page HTML, so it runs at once) holds such a press and says so under the button, on the screen. Once the form is ready, LeadForm
 * calls takeOverForm, which sends the request as if the button was pressed then. After 15 seconds of waiting the line
 * under the button gives the phone number (the form's data-late).
 */

/** Forms filled faster than this are bots (people need several seconds). The server drops them: app/api/lead/route.ts. */
export const MIN_FILL_MS = 2500;
export const HELD = "Sending your request. Please keep this page open.";
export const LATE_MS = 15000;

/** The script and takeOverForm keep their notes on the form itself: `live` = React handles it, `held` = a press waits. */
type EarlyForm = HTMLFormElement & { live?: boolean; held?: number };

export const EARLY_FORM_SCRIPT = `(function(){document.addEventListener("submit",function(e){var f=e.target;if(f.live||!f.hasAttribute("data-late"))return;e.preventDefault();e.stopImmediatePropagation();if(f.held)return;var n=f.querySelector("[data-early-note]");n.textContent=${JSON.stringify(HELD)};n.scrollIntoView({block:"center"});f.held=setTimeout(function(){n.textContent=f.getAttribute("data-late")},${LATE_MS});},true);})();`;

/** Called once React handles the form: from now on a press is its own. One that came before is sent now. */
export function takeOverForm(form: EarlyForm) {
  if (!form.held) {
    form.live = true;
    return;
  }
  // The server would take a press this soon after the page opened for a bot's
  setTimeout(() => {
    clearTimeout(form.held);
    form.querySelector("[data-early-note]")!.textContent = "";
    form.live = true;
    form.querySelector<HTMLButtonElement>("[type=submit]")!.click();
  }, Math.max(0, MIN_FILL_MS - performance.now()));
}
