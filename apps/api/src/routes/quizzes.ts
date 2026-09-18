import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as quizzes from "../controllers/quizzes.controller.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, quizzes.listQuizzes);
router.get("/:id", requireAuth, quizzes.getQuiz);
router.post("/", requireAuth, requireRole("admin"), quizzes.createQuiz);
router.put("/:id", requireAuth, requireRole("admin"), quizzes.updateQuiz);
router.delete("/:id", requireAuth, requireRole("admin"), quizzes.deleteQuiz);

export default router;
