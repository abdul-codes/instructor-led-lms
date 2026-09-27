import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import * as uploads from "../controllers/uploads.controller.js";

const router = Router();

router.post(
  "/presign",
  requireAuth,
  requireRole("admin", "instructor"),
  uploads.presignUpload,
);

export default router;
