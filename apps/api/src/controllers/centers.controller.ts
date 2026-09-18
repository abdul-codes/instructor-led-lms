import { eq, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { centers } from "../db/schema.js";
import type { Request, Response } from "express";

const centerSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  phone: z.string().min(1),
});

export async function listCenters(_req: Request, res: Response) {
  const data = await db.select().from(centers).orderBy(asc(centers.name));
  return res.json(data);
}

export async function getCenter(req: Request, res: Response) {
  const [center] = await db
    .select()
    .from(centers)
    .where(eq(centers.id, req.params.id as string))
    .limit(1);

  if (!center) {
    return res.status(404).json({ error: "Center not found" });
  }
  return res.json(center);
}

export async function createCenter(req: Request, res: Response) {
  try {
    const data = centerSchema.parse(req.body);
    const [center] = await db.insert(centers).values(data).returning();
    return res.status(201).json(center);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateCenter(req: Request, res: Response) {
  try {
    const data = centerSchema.partial().parse(req.body);
    const [center] = await db
      .update(centers)
      .set(data)
      .where(eq(centers.id, req.params.id as string))
      .returning();

    if (!center) {
      return res.status(404).json({ error: "Center not found" });
    }
    return res.json(center);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
