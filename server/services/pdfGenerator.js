import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "..", "uploads");

/**
 * Smart browser launcher: tries Playwright Chromium, then installed Google Chrome,
 * then Microsoft Edge so PDF export and assisted apply work out of the box.
 */
export const launchBrowser = async ({ headless = true } = {}) => {
  const attempts = [
    { label: "Playwright Chromium", opts: { headless } },
    { label: "Google Chrome", opts: { headless, channel: "chrome" } },
    { label: "Microsoft Edge", opts: { headless, channel: "msedge" } },
  ];

  const errors = [];
  for (const attempt of attempts) {
    try {
      const browser = await chromium.launch(attempt.opts);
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

export const buildResumeHtml = (resume = {}) => {
  const skills = Array.isArray(resume.skills) ? resume.skills.filter(Boolean) : [];
  const experience = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.projects) ? resume.projects : [];
  const education = Array.isArray(resume.education) ? resume.education : [];
  const certifications = Array.isArray(resume.certifications) ? resume.certifications.filter(Boolean) : [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(resume.fullName || "Resume")}</title>
  <style>
    * { box-sizing: border-box; }
    @page { margin: 12mm 13mm; }
    body {
      font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      font-size: 9.8pt;
      line-height: 1.42;
      margin: 0;
      padding: 0;
    }
    header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    h1 {
      font-size: 19pt;
      font-weight: 700;
      letter-spacing: 0.02em;
      margin: 0 0 2px 0;
      color: #0f172a;
    }
    .target-title {
      font-size: 10.5pt;
      color: #1d4ed8;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .contact {
      font-size: 8.8pt;
      color: #475569;
    }
    section { margin-bottom: 11px; }
    h2 {
      font-size: 9.8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2px;
      margin: 0 0 6px 0;
    }
    p { margin: 0 0 4px 0; color: #1e293b; }
    .entry { margin-bottom: 8px; page-break-inside: avoid; }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      font-weight: 700;
      color: #0f172a;
      font-size: 9.8pt;
    }
    .entry-meta {
      font-weight: 500;
      color: #475569;
      font-size: 8.8pt;
      white-space: nowrap;
    }
    ul {
      margin: 3px 0 0 16px;
      padding: 0;
    }
    li {
      margin-bottom: 2px;
      color: #1e293b;
    }
    .skills-list {
      font-size: 9.3pt;
      color: #1e293b;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(resume.fullName || "Candidate Name")}</h1>
    ${resume.targetTitle ? `<div class="target-title">${escapeHtml(resume.targetTitle)}</div>` : ""}
    ${resume.contact ? `<div class="contact">${escapeHtml(resume.contact)}</div>` : ""}
  </header>

  ${
    resume.summary
      ? `<section><h2>Professional Summary</h2><p>${escapeHtml(resume.summary)}</p></section>`
      : ""
  }

  ${
    skills.length
      ? `<section><h2>Technical &amp; Core Skills</h2><p class="skills-list">${skills.map(escapeHtml).join("  •  ")}</p></section>`
      : ""
  }

  ${
    experience.length
      ? `<section><h2>Experience</h2>${experience
          .map(
            (item) => `
          <div class="entry">
            <div class="entry-header">
              <span>${escapeHtml(item.role || "")}${item.company ? ` — ${escapeHtml(item.company)}` : ""}</span>
              <span class="entry-meta">${escapeHtml(item.period || "")}</span>
            </div>
            ${
              Array.isArray(item.bullets) && item.bullets.length
                ? `<ul>${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                : ""
            }
          </div>`
          )
          .join("")}</section>`
      : ""
  }

  ${
    projects.length
      ? `<section><h2>Projects</h2>${projects
          .map(
            (proj) => `
          <div class="entry">
            <div class="entry-header">
              <span>${escapeHtml(proj.name || "")}</span>
              <span class="entry-meta">${escapeHtml(proj.tech || "")}</span>
            </div>
            ${
              Array.isArray(proj.bullets) && proj.bullets.length
                ? `<ul>${proj.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                : ""
            }
          </div>`
          )
          .join("")}</section>`
      : ""
  }

  ${
    education.length
      ? `<section><h2>Education</h2>${education
          .map(
            (edu) => `
          <div class="entry">
            <div class="entry-header">
              <span>${escapeHtml(edu.degree || "")}${edu.school ? ` — ${escapeHtml(edu.school)}` : ""}</span>
              <span class="entry-meta">${escapeHtml(edu.period || "")}</span>
            </div>
          </div>`
          )
          .join("")}</section>`
      : ""
  }

  ${
    certifications.length
      ? `<section><h2>Certifications</h2><ul>${certifications
          .map((c) => `<li>${escapeHtml(c)}</li>`)
          .join("")}</ul></section>`
      : ""
  }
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
  const html = buildResumeHtml(rewrittenResume);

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