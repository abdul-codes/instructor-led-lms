import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as submissions from "../controllers/submissions.controller.js";

const router = Router({ mergeParams: true });

// Staff-only: a class's full results.
router.get(
  "/quiz/:quizId",
  requireAuth,
  requireRole("admin", "instructor"),
  submissions.listByQuiz,
);
// Students may only read their own history (checked in the controller).
router.get("/student/:studentId", requireAuth, submissions.listByStudent);
router.get(
  "/quiz/:quizId/check/:studentId",
  requireAuth,
  submissions.checkExisting,
);
router.post(
  "/quiz/:quizId/submit",
  requireAuth,
  requireRole("student"),
  submissions.submitQuiz,
);
router.put(
  "/:id/grade",
  requireAuth,
  requireRole("admin", "instructor"),
  submissions.gradeSubmission,
);

export default router;
