import { Router } from "express";
import {
  deleteApplication,
  getApplicationLogs,
  triggerAutoApply,
  triggerBatchApply,
  updateApplication,
} from "../controllers/applyController.js";

const router = Router();

router.get("/logs", getApplicationLogs);
router.post("/", triggerAutoApply);
router.post("/batch", triggerBatchApply);
router.patch("/:id", updateApplication);
router.delete("/:id", deleteApplication);

export default router;