import fs from "fs";
import { launchBrowser } from "./pdfGenerator.js";

const MANUAL_GATE_PATTERN =
  /(captcha|verify you are human|are you a robot|two-factor|one-time password|sign in to continue|log in to apply)/i;

const isSafeHttpUrl = (url = "") => {
  try {
    const parsed = new URL(String(url));
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const tryFill = async (page, selectors, value) => {
  if (!value) return false;
  for (const selector of selectors) {
    const field = page.locator(selector).first();
    if (await field.count()) {
      const visible = await field.isVisible().catch(() => false);
      if (visible) {
        await field.fill(String(value));
        return true;
      }
    }
  }
  return false;
};

/**
 * Assisted Playwright auto-apply helper.
 * Automatically picks Playwright Chromium, Google Chrome, or Microsoft Edge.
 * Stops cleanly and returns "requires_manual_action" on any login wall, MFA, or CAPTCHA.
 */
export const runAutoApply = async ({ job, user, boostedPdfPath, autoSubmit = false }) => {
  const logs = [];
  const addLog = (msg) => logs.push(`[${new Date().toISOString()}] ${msg}`);

  if (!job?.applyUrl || !isSafeHttpUrl(job.applyUrl)) {
    addLog("No valid HTTP/HTTPS apply URL provided for this job.");
    return { status: "skipped", logs };
  }

  if (/^https?:\/\/example\.com/i.test(job.applyUrl)) {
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
      addLog(`Login gate, MFA, or CAPTCHA detected. Open directly to finish manually: ${job.applyUrl}`);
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

    const filledLocation = await tryFill(
      page,
      ['input[name*="location" i]', 'input[placeholder*="city" i]'],
      user?.location
    );
    if (filledLocation) addLog("Filled location field.");

    const filledLinkedin = await tryFill(
      page,
      ['input[name*="linkedin" i]', 'input[placeholder*="linkedin" i]'],
      user?.linkedinUrl
    );
    if (filledLinkedin) addLog("Filled LinkedIn profile field.");

    const filledPortfolio = await tryFill(
      page,
      ['input[name*="portfolio" i]', 'input[name*="github" i]', 'input[name*="website" i]'],
      user?.portfolioUrl
    );
    if (filledPortfolio) addLog("Filled portfolio/GitHub field.");

    if (boostedPdfPath && fs.existsSync(boostedPdfPath)) {
      const fileInput = page.locator('input[type="file"]').first();
      if (await fileInput.count()) {
        await fileInput.setInputFiles(boostedPdfPath);
        addLog("Attached boosted resume PDF.");
      } else {
        addLog("No file upload input detected on the initial landing page.");
      }
    }

    if (!autoSubmit) {
      addLog(`Auto-submit is disabled in Settings. Marked for manual review & submit: ${job.applyUrl}`);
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

    addLog(`No standard submit button found. Marked for manual action: ${job.applyUrl}`);
    return { status: "requires_manual_action", logs };
  } catch (err) {
    addLog(`Browser run error: ${err.message}`);
    return { status: "failed", logs };
  } finally {
    if (browser) await browser.close();
  }
};