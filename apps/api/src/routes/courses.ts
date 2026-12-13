import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as courses from "../controllers/courses.controller.js";

const router = Router();

router.get("/", requireAuth, courses.listCourses);
router.get("/:id", requireAuth, courses.getCourse);
router.post("/", requireAuth, requireRole("admin"), courses.createCourse);
router.put("/:id", requireAuth, requireRole("admin"), courses.updateCourse);

export default router;
