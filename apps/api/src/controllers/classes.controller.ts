import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { classes } from "../db/schema.js";
import type { Request, Response } from "express";

const classSchema = z.object({
  className: z.string().min(1),
  courseId: z.string().uuid(),
  instructorId: z.string().uuid(),
  centerId: z.string().uuid(),
  startDate: z.string(),
  status: z.enum(["active", "completed", "cancelled"]).default("active"),
});

export async function listClasses(_req: Request, res: Response) {
  const data = await db.select().from(classes).orderBy(desc(classes.startDate));
  return res.json(data);
}

export async function listMyClasses(req: Request, res: Response) {
  const user = req.user!;

  // Admin sees all classes; instructor sees center-scoped classes
  if (user.role === "admin" || !user.centerId) {
    const data = await db.select().from(classes).orderBy(desc(classes.startDate));
    return res.json(data);
  }

  const data = await db
    .select()
    .from(classes)
    .where(eq(classes.centerId, user.centerId))
    .orderBy(desc(classes.startDate));
  return res.json(data);
}

export async function getClass(req: Request, res: Response) {
  const [cls] = await db
    .select()
    .from(classes)
    .where(eq(classes.id, req.params.id as string))
    .limit(1);

  if (!cls) {
    return res.status(404).json({ error: "Class not found" });
  }
  return res.json(cls);
}

export async function createClass(req: Request, res: Response) {
  try {
    const data = classSchema.parse(req.body);
    const [cls] = await db.insert(classes).values(data).returning();
    return res.status(201).json(cls);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateClass(req: Request, res: Response) {
  try {
    const data = classSchema.partial().parse(req.body);
    const [cls] = await db
      .update(classes)
      .set(data)
      .where(eq(classes.id, req.params.id as string))
      .returning();

    if (!cls) {
      return res.status(404).json({ error: "Class not found" });
    }
    return res.json(cls);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
