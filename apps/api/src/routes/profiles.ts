import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as profiles from "../controllers/profiles.controller.js";

const router = Router();

router.patch("/me", requireAuth, profiles.updateMe);
router.get("/", requireAuth, requireRole("admin"), profiles.listProfiles);
router.get("/students", requireAuth, requireRole("admin"), profiles.listStudents);
router.get("/center/:centerId", requireAuth, profiles.listByCenter);
router.get("/center/:centerId/instructors", requireAuth, profiles.listInstructorsByCenter);
router.get("/center/:centerId/students", requireAuth, profiles.listStudentsByCenter);

export default router;
