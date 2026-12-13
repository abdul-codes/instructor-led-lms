import { eq, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { courses } from "../db/schema.js";
import type { Request, Response } from "express";

const courseSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  level: z.string().min(1),
  durationWeeks: z.number().int().positive(),
  status: z.enum(["draft", "published"]).default("draft"),
  createdBy: z.string().uuid(),
});

export async function listCourses(_req: Request, res: Response) {
  const data = await db.select().from(courses).orderBy(asc(courses.title));
  return res.json(data);
}

export async function getCourse(req: Request, res: Response) {
  const [course] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, req.params.id as string))
    .limit(1);

  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }
  return res.json(course);
}

export async function createCourse(req: Request, res: Response) {
  try {
    const data = courseSchema.parse(req.body);
    const [course] = await db.insert(courses).values(data).returning();
    return res.status(201).json(course);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateCourse(req: Request, res: Response) {
  try {
    const data = courseSchema.partial().parse(req.body);
    const [course] = await db
      .update(courses)
      .set(data)
      .where(eq(courses.id, req.params.id as string))
      .returning();

    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    return res.json(course);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
