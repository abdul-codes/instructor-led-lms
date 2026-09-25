import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const ClassSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  instructorId: z.string(),
  centerId: z.string(),
  className: z.string(),
  startDate: z.string(),
  status: z.string(),
  createdAt: z.string(),
});

export type Class = z.infer<typeof ClassSchema>;

function toClass(raw: Record<string, unknown>): Class {
  return ClassSchema.parse(raw);
}

export async function getClasses(): Promise<Class[]> {
  return apiList("/api/classes", toClass);
}

export async function getClassesForCurrentUser(): Promise<Class[]> {
  return apiList("/api/classes/mine", toClass);
}

export async function createClass(cls: Omit<Class, "id" | "createdAt">): Promise<Class> {
  const data = await apiFetch<Record<string, unknown>>("/api/classes", {
    method: "POST",
    body: JSON.stringify(cls),
  });
  return toClass(data);
}

export async function updateClass(id: string, cls: Omit<Class, "id" | "createdAt">): Promise<Class> {
  const data = await apiFetch<Record<string, unknown>>(`/api/classes/${id}`, {
    method: "PUT",
    body: JSON.stringify(cls),
  });
  return toClass(data);
}
