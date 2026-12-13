import { eq, and, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { profiles } from "../db/schema.js";
import type { Request, Response } from "express";

// A signed-in user can rename themselves. Role, center and status stay
// admin-controlled.
export async function updateMe(req: Request, res: Response) {
  try {
    const { fullName } = z
      .object({ fullName: z.string().trim().min(1).max(120) })
      .parse(req.body);

    const [profile] = await db
      .update(profiles)
      .set({ fullName })
      .where(eq(profiles.id, req.user!.sub))
      .returning();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const { passwordHash: _passwordHash, ...safeProfile } = profile;
    return res.json(safeProfile);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function listProfiles(_req: Request, res: Response) {
  const data = await db.select().from(profiles).orderBy(asc(profiles.fullName));
  return res.json(data);
}

export async function listStudents(_req: Request, res: Response) {
  const data = await db
    .select()
    .from(profiles)
    .where(eq(profiles.role, "student"))
    .orderBy(asc(profiles.fullName));
  return res.json(data);
}

export async function listByCenter(req: Request, res: Response) {
  const data = await db
    .select()
    .from(profiles)
    .where(eq(profiles.centerId, req.params.centerId as string))
    .orderBy(asc(profiles.fullName));
  return res.json(data);
}

export async function listInstructorsByCenter(req: Request, res: Response) {
  const data = await db
    .select()
    .from(profiles)
    .where(
      and(
        eq(profiles.centerId, req.params.centerId as string),
        eq(profiles.role, "instructor"),
      ),
    )
    .orderBy(asc(profiles.fullName));
  return res.json(data);
}

export async function listStudentsByCenter(req: Request, res: Response) {
  const data = await db
    .select()
    .from(profiles)
    .where(
      and(
        eq(profiles.centerId, req.params.centerId as string),
        eq(profiles.role, "student"),
      ),
    )
    .orderBy(asc(profiles.fullName));
  return res.json(data);
}
