import { eq, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { modules } from "../db/schema.js";
import type { Request, Response } from "express";

const moduleSchema = z.object({
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  sequenceOrder: z.number().int().nonnegative(),
});

export async function reorderModules(req: Request, res: Response) {
  try {
    const { modules: reorderArray } = z
      .object({
        modules: z.array(
          z.object({ id: z.string().uuid(), sequenceOrder: z.number().int() }),
        ),
      })
      .parse(req.body);

    // Bulk reorder modules (upsert)
    for (const m of reorderArray) {
      await db
        .update(modules)
        .set({ sequenceOrder: m.sequenceOrder })
        .where(eq(modules.id, m.id));
    }

    return res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function listModules(req: Request, res: Response) {
  const data = await db
    .select()
    .from(modules)
    .where(eq(modules.courseId, req.params.courseId as string))
    .orderBy(asc(modules.sequenceOrder));
  return res.json(data);
}

export async function getModule(req: Request, res: Response) {
  const [mod] = await db
    .select()
    .from(modules)
    .where(eq(modules.id, req.params.id as string))
    .limit(1);

  if (!mod) {
    return res.status(404).json({ error: "Module not found" });
  }
  return res.json(mod);
}

export async function createModule(req: Request, res: Response) {
  try {
    const data = moduleSchema.parse(req.body);
    const [mod] = await db
      .insert(modules)
      .values({ ...data, courseId: req.params.courseId as string })
      .returning();
    return res.status(201).json(mod);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateModule(req: Request, res: Response) {
  try {
    const data = moduleSchema.partial().parse(req.body);
    const [mod] = await db
      .update(modules)
      .set(data)
      .where(eq(modules.id, req.params.id as string))
      .returning();

    if (!mod) {
      return res.status(404).json({ error: "Module not found" });
    }
    return res.json(mod);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteModule(req: Request, res: Response) {
  const [deleted] = await db
    .delete(modules)
    .where(eq(modules.id, req.params.id as string))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Module not found" });
  }
  return res.json({ success: true });
}
