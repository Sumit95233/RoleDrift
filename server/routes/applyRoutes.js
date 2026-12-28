import { Router } from "express";
import {
  deleteApplication,
  getApplicationLogs,
  saveTrackedJob,
  triggerAutoApply,
  triggerBatchApply,
  updateApplication,
} from "../controllers/applyController.js";

const router = Router();

router.get("/logs", getApplicationLogs);
router.post("/save", saveTrackedJob);
router.post("/", triggerAutoApply);
router.post("/batch", triggerBatchApply);
router.patch("/:id", updateApplication);
router.delete("/:id", deleteApplication);

export default router;