import { eq, and, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { classes, courseMaterials } from "../db/schema.js";
import { httpUrlSchema } from "../lib/url.js";
import type { Request, Response } from "express";

// NOTE: uploadedBy is NOT accepted from the client — it is forced from the
// authenticated user to prevent spoofing.
const materialSchema = z.object({
  weekNumber: z.number().int().positive(),
  title: z.string().min(1),
  fileUrl: httpUrlSchema,
  materialType: z.enum(["pdf", "video", "slide", "document", "link"]),
});

export async function listMaterials(req: Request, res: Response) {
  const data = await db
    .select()
    .from(courseMaterials)
    .where(eq(courseMaterials.classId, req.params.classId as string))
    .orderBy(asc(courseMaterials.weekNumber), asc(courseMaterials.uploadedAt));
  return res.json(data);
}

export async function listByWeek(req: Request, res: Response) {
  const weekNum = parseInt(req.params.weekNumber as string, 10);
  const data = await db
    .select()
    .from(courseMaterials)
    .where(
      and(
        eq(courseMaterials.classId, req.params.classId as string),
        eq(courseMaterials.weekNumber, weekNum),
      ),
    )
    .orderBy(asc(courseMaterials.uploadedAt));
  return res.json(data);
}

export async function createMaterial(req: Request, res: Response) {
  try {
    const data = materialSchema.parse(req.body);
    const classId = req.params.classId as string;

    // Verify the class exists before attaching materials to it
    const [cls] = await db
      .select({ id: classes.id })
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);
    if (!cls) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Create new material record (uploader forced from auth token)
    const [material] = await db
      .insert(courseMaterials)
      .values({ ...data, classId, uploadedBy: req.user!.sub })
      .returning();
    return res.status(201).json(material);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteMaterial(req: Request, res: Response) {
  const [deleted] = await db
    .delete(courseMaterials)
    .where(eq(courseMaterials.id, req.params.id as string))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Material not found" });
  }
  return res.json({ success: true });
}
