import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as auth from "../controllers/auth.controller.js";

const router = Router();

router.post("/login", auth.login);
router.post("/logout", requireAuth, auth.logout);
router.get("/me", requireAuth, auth.getMe);
router.post("/refresh", auth.refresh);
router.post("/reset-password", auth.resetPassword);
router.post("/update-password", auth.updatePassword);
router.post("/change-password", requireAuth, auth.changePassword);

export default router;
