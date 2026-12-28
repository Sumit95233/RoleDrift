import fs from "fs";
import { launchBrowser } from "./pdfGenerator.js";

const MANUAL_GATE_PATTERN =
  /(captcha|verify you are human|are you a robot|two-factor|one-time password|sign in to continue|log in to apply)/i;

const tryFill = async (page, selectors, value) => {
  if (!value) return false;
  for (const selector of selectors) {
    const field = page.locator(selector).first();
    if (await field.count()) {
      const visible = await field.isVisible().catch(() => false);
      if (visible) {
        await field.fill(value);
        return true;
      }
    }
  }
  return false;
};

/**
 * Assisted Playwright auto-apply helper.
 * Automatically picks installed Chrome/Edge or Playwright Chromium.
 * Stops and returns status "requires_manual_action" whenever a login wall,
 * MFA prompt, or CAPTCHA / anti-bot check is encountered.
 */
export const runAutoApply = async ({ job, user, boostedPdfPath, autoSubmit = false }) => {
  const logs = [];
  const addLog = (msg) => {
    logs.push(`[${new Date().toISOString()}] ${msg}`);
  };

  if (!job?.applyUrl) {
    addLog("No apply URL provided for this job.");
    return { status: "skipped", logs };
  }

  if (/^https:\/\/example\.com/i.test(job.applyUrl)) {
    addLog("Sample job URL detected — queued in tracker without launching browser.");
    return { status: "queued", logs };
  }

  let browser;
  try {
    const headless = process.env.PLAYWRIGHT_HEADLESS === "true";
    addLog(`Launching browser (headless=${headless}) for ${job.company} — ${job.title}`);
    browser = await launchBrowser({ headless });
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);

    await page.goto(job.applyUrl, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);

    const bodyText = await page.locator("body").innerText().catch(() => "");
    if (MANUAL_GATE_PATTERN.test(bodyText)) {
      addLog("Login gate, MFA, or CAPTCHA detected. Stopping for manual user completion.");
      return { status: "requires_manual_action", logs };
    }

    const filledName = await tryFill(
      page,
      ['input[name*="name" i]', 'input[autocomplete="name"]', 'input[placeholder*="full name" i]'],
      user?.name
    );
    if (filledName) addLog("Filled full name field.");

    const filledEmail = await tryFill(
      page,
      ['input[type="email"]', 'input[name*="email" i]'],
      user?.email
    );
    if (filledEmail) addLog("Filled email field.");

    const filledPhone = await tryFill(
      page,
      ['input[type="tel"]', 'input[name*="phone" i]'],
      user?.phone
    );
    if (filledPhone) addLog("Filled phone field.");

    const filledLinkedin = await tryFill(
      page,
      ['input[name*="linkedin" i]', 'input[placeholder*="linkedin" i]'],
      user?.linkedinUrl
    );
    if (filledLinkedin) addLog("Filled LinkedIn profile field.");

    if (boostedPdfPath && fs.existsSync(boostedPdfPath)) {
      const fileInput = page.locator('input[type="file"]').first();
      if (await fileInput.count()) {
        await fileInput.setInputFiles(boostedPdfPath);
        addLog("Attached boosted resume PDF.");
      } else {
        addLog("No file upload input found on the initial application page.");
      }
    }

    if (!autoSubmit) {
      addLog("Auto-submit is disabled in Settings. Marked for manual review & submit.");
      return { status: "requires_manual_action", logs };
    }

    const submitBtn = page
      .locator('button[type="submit"], button:has-text("Submit Application"), button:has-text("Apply Now")')
      .first();

    if (await submitBtn.count()) {
      await submitBtn.click();
      addLog("Clicked submit button.");
      return { status: "applied", logs };
    }

    addLog("Could not find a standard submit button. Marked for manual action.");
    return { status: "requires_manual_action", logs };
  } catch (err) {
    addLog(`Browser run error: ${err.message}`);
    return { status: "failed", logs };
  } finally {
    if (browser) await browser.close();
  }
};