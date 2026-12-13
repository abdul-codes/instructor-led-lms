import { Router } from "express";
import { publicFormLimiter } from "../middleware/rateLimit.js";
import * as publicCtl from "../controllers/public.controller.js";

const router = Router();

// No auth — these are reachable by visitors on the public site.
router.get("/courses", publicCtl.listPublicCourses);
router.post("/enroll", publicFormLimiter, publicCtl.createEnrollmentRequest);

export default router;
