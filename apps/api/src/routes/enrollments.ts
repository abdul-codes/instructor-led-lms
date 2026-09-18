import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as enrollments from "../controllers/enrollments.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), enrollments.listEnrollments);
router.get("/student/:studentId", requireAuth, enrollments.listByStudent);
router.get("/class/:classId", requireAuth, enrollments.listByClass);
router.post("/", requireAuth, requireRole("admin"), enrollments.createEnrollment);
router.put("/:id", requireAuth, requireRole("admin"), enrollments.updateEnrollment);

export default router;
