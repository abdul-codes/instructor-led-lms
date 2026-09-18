import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as lessons from "../controllers/lessons.controller.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, lessons.listLessons);
router.get("/by-course/:courseId", requireAuth, lessons.listByCourse);
router.get("/:id", requireAuth, lessons.getLesson);
router.post("/", requireAuth, requireRole("admin"), lessons.createLesson);
router.put("/:id", requireAuth, requireRole("admin"), lessons.updateLesson);
router.delete("/:id", requireAuth, requireRole("admin"), lessons.deleteLesson);

export default router;
