// Launch Chromium for QA scripts: Playwright's own build if its cache has it, else the installed Google Chrome
// (installing browsers would write outside the project, which the rules forbid).
import { chromium } from "playwright";

export async function launch(opts = {}) {
  try { return await chromium.launch(opts); }
  catch (e) {
    if (!String(e.message).includes("Executable doesn't exist")) throw e;
    return chromium.launch({ ...opts, channel: "chrome" });
  }
}
