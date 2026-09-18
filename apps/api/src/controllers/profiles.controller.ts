import { eq, and, asc } from "drizzle-orm";
import { db } from "../db/index.js";
import { profiles } from "../db/schema.js";
import type { Request, Response } from "express";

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
