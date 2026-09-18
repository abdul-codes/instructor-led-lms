import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { profiles } from "../db/schema.js";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1),
  role: z.enum(["admin", "instructor", "student"]),
  centerId: z.string().uuid(),
});

export async function createUser(req: Request, res: Response) {
  try {
    const data = createUserSchema.parse(req.body);

    // Check for existing user
    const [existing] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, data.email))
      .limit(1);

    if (existing) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const [user] = await db
      .insert(profiles)
      .values({
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        role: data.role,
        centerId: data.centerId,
      })
      .returning();

    const { passwordHash: _pw, ...safe } = user;
    return res.status(201).json(safe);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Create user error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
