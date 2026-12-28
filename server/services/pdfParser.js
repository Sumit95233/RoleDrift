import fs from "fs/promises";
import path from "path";
import { createRequire } from "module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
// Import internal parser directly to skip pdf-parse's debug entry block.
const pdfParse = require("pdf-parse/lib/pdf-parse.js");

const normalizeText = (text = "") =>
  text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const extractTextFromFile = async (filePath, originalName = "") => {
  const ext = path.extname(originalName || filePath).toLowerCase();
  const buffer = await fs.readFile(filePath);

  if (ext === ".pdf") {
    const parsed = await pdfParse(buffer);
    const text = normalizeText(parsed.text);
    if (!text) {
      throw new Error("Could not extract readable text from PDF (file may be image-only).");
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

  throw new Error(`Unsupported file type "${ext}". Please upload a PDF or DOCX resume.`);
};