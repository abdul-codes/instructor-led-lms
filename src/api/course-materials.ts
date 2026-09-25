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

export async function uploadFile(_bucket: string, _path: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const data = await apiFetch<{ url: string }>("/api/uploads", {
    method: "POST",
    body: formData,
    headers: {},
  });

  return data.url;
}
