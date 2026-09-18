import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as modules from "../controllers/modules.controller.js";

const router = Router({ mergeParams: true });

router.put("/reorder/all", requireAuth, requireRole("admin"), modules.reorderModules);
router.get("/", requireAuth, modules.listModules);
router.get("/:id", requireAuth, modules.getModule);
router.post("/", requireAuth, requireRole("admin"), modules.createModule);
router.put("/:id", requireAuth, requireRole("admin"), modules.updateModule);
router.delete("/:id", requireAuth, requireRole("admin"), modules.deleteModule);

export default router;
