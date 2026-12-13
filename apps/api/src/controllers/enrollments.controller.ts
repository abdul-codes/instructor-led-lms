import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { classEnrollments } from "../db/schema.js";
import type { Request, Response } from "express";

const enrollmentSchema = z.object({
  studentId: z.string().uuid(),
  classId: z.string().uuid(),
  status: z.enum(["active", "dropped", "completed"]).default("active"),
});

export async function listEnrollments(_req: Request, res: Response) {
  const data = await db.select().from(classEnrollments).orderBy(desc(classEnrollments.enrolledAt));
  return res.json(data);
}

export async function listByStudent(req: Request, res: Response) {
  const data = await db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.studentId, req.params.studentId as string))
    .orderBy(desc(classEnrollments.enrolledAt));
  return res.json(data);
}

export async function listByClass(req: Request, res: Response) {
  const data = await db
    .select()
    .from(classEnrollments)
    .where(eq(classEnrollments.classId, req.params.classId as string))
    .orderBy(desc(classEnrollments.enrolledAt));
  return res.json(data);
}

export async function createEnrollment(req: Request, res: Response) {
  try {
    const data = enrollmentSchema.parse(req.body);
    const [enrollment] = await db.insert(classEnrollments).values(data).returning();
    return res.status(201).json(enrollment);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateEnrollment(req: Request, res: Response) {
  try {
    const data = enrollmentSchema.partial().parse(req.body);
    const [enrollment] = await db
      .update(classEnrollments)
      .set(data)
      .where(eq(classEnrollments.id, req.params.id as string))
      .returning();

    if (!enrollment) {
      return res.status(404).json({ error: "Enrollment not found" });
    }
    return res.json(enrollment);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
