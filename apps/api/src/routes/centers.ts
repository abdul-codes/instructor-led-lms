import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as centers from "../controllers/centers.controller.js";

const router = Router();

router.get("/", requireAuth, centers.listCenters);
router.get("/:id", requireAuth, centers.getCenter);
router.post("/", requireAuth, requireRole("admin"), centers.createCenter);
router.put("/:id", requireAuth, requireRole("admin"), centers.updateCenter);

export default router;
