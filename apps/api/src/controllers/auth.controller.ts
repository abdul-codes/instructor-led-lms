import bcrypt from "bcryptjs";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { profiles, refreshTokens, passwordResetTokens } from "../db/schema.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../lib/jwt.js";
import { sendResetEmail } from "../lib/mail.js";
import type { Request, Response } from "express";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Find user by email
    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, email))
      .limit(1);

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Verify password against bcrypt hash (null = legacy Supabase user, must reset password)
    if (!user.passwordHash) {
      return res
        .status(401)
        .json({ error: "Invalid email or password" });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate tokens
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      centerId: user.centerId,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token in DB
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Never leak the password hash to the client
    const { passwordHash: _passwordHash, ...safeProfile } = user;

    return res.json({
      session: {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: Date.now() + 3600000,
      },
      user: { id: user.id, email: user.email },
      profile: safeProfile,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function logout(req: Request, res: Response) {
  try {
    // Delete refresh token from DB
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, req.user!.sub));
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getMe(req: Request, res: Response) {
  try {
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, req.user!.sub))
      .limit(1);

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    // Never leak the password hash to the client
    const { passwordHash: _passwordHash, ...safeProfile } = profile;
    return res.json(safeProfile);
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(400).json({ error: "Missing refresh_token" });
    }

    const decoded = verifyRefreshToken(refresh_token);

    // Verify token exists in DB
    const [stored] = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.token, refresh_token))
      .limit(1);

    if (!stored) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    // Get user profile
    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, decoded.sub))
      .limit(1);

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Rotate: delete old, issue new
    await db.delete(refreshTokens).where(eq(refreshTokens.id, stored.id));

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      centerId: user.centerId,
    };

    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    await db.insert(refreshTokens).values({
      userId: user.id,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return res.json({
      session: {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        expires_at: Date.now() + 3600000,
      },
    });
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);

    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, email))
      .limit(1);

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({ success: true });
    }

    // Generate reset token
    const token = crypto.randomBytes(32).toString("hex");
    await db.insert(passwordResetTokens).values({
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    // Send email
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendResetEmail({ to: email, resetUrl });

    return res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Reset password error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// Signed-in users change their own password with the current one as proof.
export async function changePassword(req: Request, res: Response) {
  try {
    const { currentPassword, newPassword } = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8).max(200),
      })
      .parse(req.body);

    const [user] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, req.user!.sub))
      .limit(1);

    if (!user?.passwordHash) {
      return res
        .status(400)
        .json({ error: "This account has no password yet. Use the invite link instead." });
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db
      .update(profiles)
      .set({ passwordHash })
      .where(eq(profiles.id, user.id));

    return res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Change password error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updatePassword(req: Request, res: Response) {
  try {
    const { token, password } = z
      .object({ token: z.string(), password: z.string().min(8) })
      .parse(req.body);

    // Find valid token
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token))
      .limit(1);

    if (!resetToken || new Date() > resetToken.expiresAt) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    // Hash new password and persist it on the profile
    const passwordHash = await bcrypt.hash(password, 12);
    await db
      .update(profiles)
      .set({ passwordHash })
      .where(eq(profiles.id, resetToken.userId));

    // Delete the reset token
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.id, resetToken.id));

    // Delete all refresh tokens for this user (force re-login)
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.userId, resetToken.userId));

    return res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Update password error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
