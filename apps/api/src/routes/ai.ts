import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as ai from "../controllers/ai.controller.js";

const router = Router();

router.post(
  "/generate-quiz",
  requireAuth,
  requireRole("admin", "instructor"),
  ai.generateQuiz,
);

export default router;
