import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as requests from "../controllers/enrollment-requests.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), requests.listRequests);
router.post("/:id/approve", requireAuth, requireRole("admin"), requests.approveRequest);
router.post("/:id/reject", requireAuth, requireRole("admin"), requests.rejectRequest);

export default router;
