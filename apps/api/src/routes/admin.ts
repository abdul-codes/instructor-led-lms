import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as admin from "../controllers/admin.controller.js";

const router = Router();

router.post("/create-user", requireAuth, requireRole("admin"), admin.createUser);

export default router;
