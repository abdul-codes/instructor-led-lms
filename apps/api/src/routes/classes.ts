import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as classes from "../controllers/classes.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), classes.listClasses);
router.get("/mine", requireAuth, classes.listMyClasses);
router.get("/:id", requireAuth, classes.getClass);
router.post("/", requireAuth, requireRole("admin"), classes.createClass);
router.put("/:id", requireAuth, requireRole("admin"), classes.updateClass);

export default router;
