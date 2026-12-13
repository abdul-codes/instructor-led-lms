import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as materials from "../controllers/materials.controller.js";

const router = Router({ mergeParams: true });

router.get("/", requireAuth, materials.listMaterials);
router.get("/week/:weekNumber", requireAuth, materials.listByWeek);
router.post("/", requireAuth, requireRole("admin", "instructor"), materials.createMaterial);
router.delete("/:id", requireAuth, requireRole("admin", "instructor"), materials.deleteMaterial);

export default router;
