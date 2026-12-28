import fsSync from "fs";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "..", "uploads");

let cachedBrowserInfo = null;

/**
 * Fast non-launching browser check for /api/health diagnostics.
 */
export const detectBrowser = () => {
  if (cachedBrowserInfo) return cachedBrowserInfo;

  const candidates =
    process.platform === "win32"
      ? [
          { label: "Google Chrome", path: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" },
          { label: "Google Chrome", path: "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe" },
          { label: "Microsoft Edge", path: "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe" },
          { label: "Microsoft Edge", path: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" },
        ]
      : process.platform === "darwin"
        ? [
            { label: "Google Chrome", path: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" },
            { label: "Microsoft Edge", path: "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" },
          ]
        : [
            { label: "Google Chrome", path: "/usr/bin/google-chrome" },
            { label: "Chromium", path: "/usr/bin/chromium" },
            { label: "Chromium", path: "/usr/bin/chromium-browser" },
          ];

  for (const c of candidates) {
    if (fsSync.existsSync(c.path)) {
      cachedBrowserInfo = { available: true, label: c.label };
      return cachedBrowserInfo;
    }
  }

  try {
    const pwExec = chromium.executablePath();
    if (pwExec && fsSync.existsSync(pwExec)) {
      cachedBrowserInfo = { available: true, label: "Playwright Chromium" };
      return cachedBrowserInfo;
    }
  } catch {
    // Ignore when Playwright browser isn't installed.
  }

  cachedBrowserInfo = { available: false, label: "None detected" };
  return cachedBrowserInfo;
};

/**
 * Smart browser launcher: tries Playwright Chromium, then installed Google Chrome,
 * then Microsoft Edge so PDF export and assisted apply work out of the box.
 */
export const launchBrowser = async ({ headless = true } = {}) => {
  const attempts = [
    ...(process.env.CHROME_PATH ? [{ label: "System Chromium", opts: { headless, executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--disable-setuid-sandbox"] } }] : []),
    { label: "Playwright Chromium", opts: { headless } },
    { label: "Google Chrome", opts: { headless, channel: "chrome" } },
    { label: "Microsoft Edge", opts: { headless, channel: "msedge" } },
  ];

  const errors = [];
  for (const attempt of attempts) {
    try {
      const browser = await chromium.launch(attempt.opts);
      cachedBrowserInfo = { available: true, label: attempt.label };
      return browser;
    } catch (err) {
      errors.push(`${attempt.label}: ${err.message.split("\n")[0]}`);
    }
  }

  throw new Error(
    `No compatible browser found (${errors.join(" | ")}). Install Google Chrome or run "npx playwright install chromium" inside server/.`
  );
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const renderContactLine = (contact = "") => {
  if (!contact) return "";
  return contact
    .split(/\s*\|\s*/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
        return `<a href="mailto:${escapeHtml(part)}">${escapeHtml(part)}</a>`;
      }
      if (/^(https?:\/\/)?(www\.)?(linkedin\.com|github\.com|[a-z0-9-]+\.[a-z]{2,}\/)/i.test(part)) {
        const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(part.replace(/^https?:\/\//i, ""))}</a>`;
      }
      return escapeHtml(part);
    })
    .join("  &middot;  ");
};

export const buildResumeHtml = (resume = {}, { preview = false } = {}) => {
  const skills = Array.isArray(resume.skills) ? resume.skills.filter(Boolean) : [];
  const experience = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.projects) ? resume.projects : [];
  const education = Array.isArray(resume.education) ? resume.education : [];
  const certifications = Array.isArray(resume.certifications) ? resume.certifications.filter(Boolean) : [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(resume.fullName || "Resume")}</title>
  <style>
    * { box-sizing: border-box; }
    @page { size: A4; margin: 11mm 13mm; }
    body {
      font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      color: #141413;
      font-size: 9.5pt;
      line-height: 1.44;
      margin: 0;
      padding: ${preview ? "24px 16px" : "0"};
      background: ${preview ? "#f3f2ee" : "#ffffff"};
    }
    .sheet {
      ${preview ? "max-width: 794px; margin: 0 auto; background: #ffffff; padding: 38px 44px; border: 1px solid #e6e4de; border-radius: 6px; box-shadow: 0 12px 32px -18px rgba(20,20,19,0.2);" : ""}
    }
    header {
      border-bottom: 1.75px solid #141413;
      padding-bottom: 9px;
      margin-bottom: 13px;
    }
    h1 {
      font-size: 19pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      margin: 0 0 2px 0;
      color: #141413;
    }
    .target-title {
      font-size: 10.2pt;
      color: #166534;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .contact { font-size: 8.6pt; color: #5c5b56; }
    .contact a { color: #5c5b56; text-decoration: none; }
    section { margin-bottom: 12px; }
    h2 {
      font-size: 9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: #141413;
      border-bottom: 1px solid #d4d1c9;
      padding-bottom: 2.5px;
      margin: 0 0 6px 0;
    }
    p { margin: 0 0 4px 0; color: #2a2926; }
    .entry { margin-bottom: 8.5px; page-break-inside: avoid; }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      font-weight: 700;
      color: #141413;
      font-size: 9.6pt;
    }
    .entry-meta {
      font-weight: 500;
      color: #5c5b56;
      font-size: 8.5pt;
      white-space: nowrap;
    }
    ul { margin: 3px 0 0 16px; padding: 0; }
    li { margin-bottom: 2.5px; color: #2a2926; }
    .skills-list { font-size: 9.1pt; color: #2a2926; line-height: 1.55; }
    @media print {
      body { padding: 0; background: #ffffff; }
      .sheet { border: none; box-shadow: none; padding: 0; max-width: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <h1>${escapeHtml(resume.fullName || "Candidate Name")}</h1>
      ${resume.targetTitle ? `<div class="target-title">${escapeHtml(resume.targetTitle)}</div>` : ""}
      ${resume.contact ? `<div class="contact">${renderContactLine(resume.contact)}</div>` : ""}
    </header>
    ${resume.summary ? `<section><h2>Professional Summary</h2><p>${escapeHtml(resume.summary)}</p></section>` : ""}
    ${skills.length ? `<section><h2>Technical &amp; Core Skills</h2><p class="skills-list">${skills.map(escapeHtml).join("  &bull;  ")}</p></section>` : ""}
    ${
      experience.length
        ? `<section><h2>Experience</h2>${experience
            .map(
              (item) => `<div class="entry">
              <div class="entry-header">
                <span>${escapeHtml(item.role || "")}${item.company ? ` &mdash; ${escapeHtml(item.company)}` : ""}</span>
                <span class="entry-meta">${escapeHtml(item.period || "")}</span>
              </div>
              ${Array.isArray(item.bullets) && item.bullets.length ? `<ul>${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
            </div>`
            )
            .join("")}</section>`
        : ""
    }
    ${
      projects.length
        ? `<section><h2>Projects</h2>${projects
            .map(
              (proj) => `<div class="entry">
              <div class="entry-header">
                <span>${escapeHtml(proj.name || "")}</span>
                <span class="entry-meta">${escapeHtml(proj.tech || "")}</span>
              </div>
              ${Array.isArray(proj.bullets) && proj.bullets.length ? `<ul>${proj.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
            </div>`
            )
            .join("")}</section>`
        : ""
    }
    ${
      education.length
        ? `<section><h2>Education</h2>${education
            .map(
              (edu) => `<div class="entry">
              <div class="entry-header">
                <span>${escapeHtml(edu.degree || "")}${edu.school ? ` &mdash; ${escapeHtml(edu.school)}` : ""}</span>
                <span class="entry-meta">${escapeHtml(edu.period || "")}</span>
              </div>
            </div>`
            )
            .join("")}</section>`
        : ""
    }
    ${
      certifications.length
        ? `<section><h2>Certifications</h2><ul>${certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul></section>`
        : ""
    }
  </div>
</body>
</html>`;
};

export const generateBoostedPdf = async (rewrittenResume, label = "boosted-resume") => {
  await fs.mkdir(uploadsDir, { recursive: true });

  const safeLabel =
    String(label)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "boosted-resume";
  const filename = `${safeLabel}-${Date.now()}.pdf`;
  const outputPath = path.join(uploadsDir, filename);
  const html = buildResumeHtml(rewrittenResume, { preview: false });

  let browser;
  try {
    browser = await launchBrowser({ headless: true });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
    });
    return { filename, outputPath };
  } finally {
    if (browser) await browser.close();
  }
};