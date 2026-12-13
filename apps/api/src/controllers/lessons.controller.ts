import { eq, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { lessons, modules } from "../db/schema.js";
import { httpUrlSchema } from "../lib/url.js";
import type { Request, Response } from "express";

const lessonSchema = z.object({
  title: z.string().min(1),
  contentType: z.enum(["video", "doc", "slide", "link", "text", "code"]),
  contentUrl: httpUrlSchema.nullable().optional(),
  contentBody: z.string().nullable().optional(),
  weekNumber: z.number().int().positive(),
  sequenceOrder: z.number().int().nonnegative(),
});

export async function listLessons(req: Request, res: Response) {
  const data = await db
    .select()
    .from(lessons)
    .where(eq(lessons.moduleId, req.params.moduleId as string))
    .orderBy(asc(lessons.sequenceOrder));
  return res.json(data);
}

export async function listByCourse(req: Request, res: Response) {
  const data = await db
    .select({
      id: lessons.id,
      moduleId: lessons.moduleId,
      title: lessons.title,
      contentType: lessons.contentType,
      contentUrl: lessons.contentUrl,
      contentBody: lessons.contentBody,
      weekNumber: lessons.weekNumber,
      sequenceOrder: lessons.sequenceOrder,
      createdAt: lessons.createdAt,
    })
    .from(lessons)
    .innerJoin(modules, eq(lessons.moduleId, modules.id))
    .where(eq(modules.courseId, req.params.courseId as string))
    .orderBy(asc(lessons.weekNumber), asc(lessons.sequenceOrder));
  return res.json(data);
}

export async function getLesson(req: Request, res: Response) {
  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, req.params.id as string))
    .limit(1);

  if (!lesson) {
    return res.status(404).json({ error: "Lesson not found" });
  }
  return res.json(lesson);
}

export async function createLesson(req: Request, res: Response) {
  try {
    const data = lessonSchema.parse(req.body);
    const [lesson] = await db
      .insert(lessons)
      .values({ ...data, moduleId: req.params.moduleId as string })
      .returning();
    return res.status(201).json(lesson);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateLesson(req: Request, res: Response) {
  try {
    const data = lessonSchema.partial().parse(req.body);
    const [lesson] = await db
      .update(lessons)
      .set(data)
      .where(eq(lessons.id, req.params.id as string))
      .returning();

    if (!lesson) {
      return res.status(404).json({ error: "Lesson not found" });
    }
    return res.json(lesson);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteLesson(req: Request, res: Response) {
  const [deleted] = await db
    .delete(lessons)
    .where(eq(lessons.id, req.params.id as string))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Lesson not found" });
  }
  return res.json({ success: true });
}
