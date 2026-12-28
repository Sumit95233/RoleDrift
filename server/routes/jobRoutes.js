import { Router } from "express";
import { getMatchedJobs, matchSingleJob } from "../controllers/jobController.js";

const router = Router();

router.get("/", getMatchedJobs);
router.post("/match", matchSingleJob);

export default router;