import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import multer from "multer";
import {
  boostResume,
  createCoverLetter,
  createInterviewPrep,
  downloadBoostedResume,
  getProfile,
  previewBoostedResume,
  updateSettings,
  uploadResume,
} from "../controllers/resumeController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, "..", "uploads");

const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".txt"]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .slice(0, 40);
    cb(null, `${base || "resume"}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error("Only PDF, DOCX, and TXT resumes are supported.");
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

const router = Router();

router.get("/profile", getProfile);
router.put("/settings", updateSettings);
router.post("/upload", upload.single("resume"), uploadResume);
router.post("/boost", boostResume);
router.post("/cover-letter", createCoverLetter);
router.post("/interview-prep", createInterviewPrep);
router.get("/preview", previewBoostedResume);
router.get("/download/:filename", downloadBoostedResume);

export default router;