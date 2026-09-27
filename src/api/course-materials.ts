import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const CourseMaterialSchema = z.object({
  id: z.string(),
  classId: z.string(),
  weekNumber: z.number(),
  title: z.string(),
  fileUrl: z.string(),
  materialType: z.enum(["pdf", "video", "slide", "document", "link"]),
  uploadedBy: z.string(),
  uploadedAt: z.string(),
});

export type CourseMaterial = z.infer<typeof CourseMaterialSchema>;

function toCourseMaterial(raw: Record<string, unknown>): CourseMaterial {
  return CourseMaterialSchema.parse(raw);
}

export async function getMaterialsByClass(classId: string): Promise<CourseMaterial[]> {
  return apiList(`/api/classes/${classId}/materials`, toCourseMaterial);
}

export async function getMaterialsByClassAndWeek(classId: string, weekNumber: number): Promise<CourseMaterial[]> {
  return apiList(`/api/classes/${classId}/materials/week/${weekNumber}`, toCourseMaterial);
}

export async function createMaterial(material: Omit<CourseMaterial, "id" | "uploadedAt">): Promise<CourseMaterial> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/classes/${material.classId}/materials`,
    {
      method: "POST",
      body: JSON.stringify({
        weekNumber: material.weekNumber,
        title: material.title,
        fileUrl: material.fileUrl,
        materialType: material.materialType,
      }),
    },
  );
  return toCourseMaterial(data);
}

export async function deleteMaterial(id: string): Promise<void> {
  await apiFetch(`/api/materials/${id}`, { method: "DELETE" });
}

export async function uploadFile(file: File): Promise<string> {
  const contentType = file.type || "application/octet-stream";
  const { uploadUrl, url } = await apiFetch<{ uploadUrl: string; url: string }>(
    "/api/uploads/presign",
    {
      method: "POST",
      body: JSON.stringify({ filename: file.name, contentType, size: file.size }),
    },
  );

  // Upload the bytes straight to object storage — no API hop, no credentials.
  const res = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": contentType },
  });
  if (!res.ok) throw new Error("Upload failed");

  return url;
}
