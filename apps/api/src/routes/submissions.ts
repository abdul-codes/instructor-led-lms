import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as submissions from "../controllers/submissions.controller.js";

const router = Router({ mergeParams: true });

router.get("/quiz/:quizId", requireAuth, submissions.listByQuiz);
router.get("/student/:studentId", requireAuth, submissions.listByStudent);
router.get("/quiz/:quizId/check/:studentId", requireAuth, submissions.checkExisting);
router.post("/quiz/:quizId/submit", requireAuth, requireRole("student"), submissions.submitQuiz);
router.put("/:id/grade", requireAuth, requireRole("admin", "instructor"), submissions.gradeSubmission);

export default router;
