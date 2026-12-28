import fs from "fs/promises";
import path from "path";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

const normalizeText = (text = "") =>
  text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const extractPageLines = (items = []) => {
  const lines = [];
  let currentY = null;
  let currentLine = [];

  for (const item of items) {
    if (!item || typeof item.str !== "string") continue;
    const str = item.str;
    if (!str.trim() && !item.hasEOL) continue;

    const y = Math.round(item.transform?.[5] ?? 0);
    if (currentY !== null && Math.abs(y - currentY) > 3) {
      if (currentLine.length) lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
      currentLine = [];
    }
    currentY = y;
    if (str.trim()) currentLine.push(str.trim());

    if (item.hasEOL && currentLine.length) {
      lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
      currentLine = [];
      currentY = null;
    }
  }

  if (currentLine.length) lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
  return lines.join("\n");
};

const extractPdfTextWithPdfJs = async (buffer) => {
  const data = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
    isEvalSupported: false,
    stopAtErrors: false,
    verbosity: pdfjsLib.VerbosityLevel?.ERRORS ?? 0,
  });

  const doc = await loadingTask.promise;
  try {
    const pages = [];
    for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
      const page = await doc.getPage(pageNum);
      const textContent = await page.getTextContent({ includeMarkedContent: false });
      const pageText = extractPageLines(textContent.items);
      if (pageText) pages.push(pageText);
    }
    return normalizeText(pages.join("\n\n"));
  } finally {
    if (typeof doc?.destroy === "function") await doc.destroy();
    else if (typeof loadingTask?.destroy === "function") await loadingTask.destroy();
  }
};

// Lightweight fallback for heavily malformed XRef PDFs containing plain text streams.
const extractRawPdfFallback = (buffer) => {
  const raw = buffer.toString("latin1");
  const chunks = [];
  const parenRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
  let match;
  while ((match = parenRegex.exec(raw)) !== null) {
    chunks.push(
      match[1]
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, " ")
        .replace(/\\\(/g, "(")
        .replace(/\\\)/g, ")")
        .replace(/\\\\/g, "\\")
    );
  }
  return normalizeText(chunks.join(" "));
};

export const extractTextFromFile = async (filePath, originalName = "") => {
  const ext = path.extname(originalName || filePath).toLowerCase();
  const buffer = await fs.readFile(filePath);

  if (ext === ".pdf") {
    let text = "";
    try {
      text = await extractPdfTextWithPdfJs(buffer);
    } catch (err) {
      console.warn("pdfjs-dist failed, trying raw fallback:", err.message);
      text = extractRawPdfFallback(buffer);
      if (!text) {
        throw new Error(
          `Could not parse this PDF (${err.message}). Try re-exporting it from Google Docs/Word or uploading a DOCX file.`
        );
      }
    }

    if (!text) {
      throw new Error("Could not extract readable text from PDF (file may be scanned/image-only).");
    }
    return text;
  }

  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ buffer });
    const text = normalizeText(result.value);
    if (!text) {
      throw new Error("Could not extract readable text from DOCX file.");
    }
    return text;
  }

  if (ext === ".txt") {
    return normalizeText(buffer.toString("utf-8"));
  }

  throw new Error(`Unsupported file type "${ext}". Please upload a PDF, DOCX, or TXT resume.`);
};