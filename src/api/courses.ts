import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const CourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  level: z.string(),
  durationWeeks: z.number(),
  status: z.enum(["draft", "published"]),
  createdBy: z.string(),
  createdAt: z.string(),
});

export type Course = z.infer<typeof CourseSchema>;

function toCourse(raw: Record<string, unknown>): Course {
  return CourseSchema.parse(raw);
}

export async function getCourses(): Promise<Course[]> {
  return apiList("/api/courses", toCourse);
}

export async function getCourseById(id: string): Promise<Course> {
  const data = await apiFetch<Record<string, unknown>>(`/api/courses/${id}`);
  return toCourse(data);
}

export async function createCourse(course: Omit<Course, "id" | "createdAt">): Promise<Course> {
  const data = await apiFetch<Record<string, unknown>>("/api/courses", {
    method: "POST",
    body: JSON.stringify(course),
  });
  return toCourse(data);
}

export async function updateCourse(id: string, course: Omit<Course, "id" | "createdAt">): Promise<Course> {
  const data = await apiFetch<Record<string, unknown>>(`/api/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(course),
  });
  return toCourse(data);
}
