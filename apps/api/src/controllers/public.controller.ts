import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { courses, enrollmentRequests } from "../db/schema.js";
import type { Request, Response } from "express";

// Public catalog: only published courses are visible to visitors.
export async function listPublicCourses(_req: Request, res: Response) {
  const data = await db
    .select({
      id: courses.id,
      title: courses.title,
      description: courses.description,
      level: courses.level,
      durationWeeks: courses.durationWeeks,
    })
    .from(courses)
    .where(eq(courses.status, "published"))
    .orderBy(asc(courses.title));
  return res.json(data);
}

const enrollSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional().nullable(),
  courseId: z.string().uuid(),
  message: z.string().max(1000).optional().nullable(),
});

// A visitor requests a seat in a course. No account is created here — an admin
// reviews the request and assigns the class.
export async function createEnrollmentRequest(req: Request, res: Response) {
  try {
    const data = enrollSchema.parse(req.body);

    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, data.courseId))
      .limit(1);

    if (!course || course.status !== "published") {
      return res.status(400).json({ error: "This course is not open for enrollment" });
    }

    const [created] = await db
      .insert(enrollmentRequests)
      .values({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone ?? null,
        courseId: data.courseId,
        message: data.message ?? null,
      })
      .returning();

    return res.status(201).json({ success: true, id: created.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Enrollment request error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
