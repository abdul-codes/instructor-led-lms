import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const PublicCourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  level: z.string(),
  durationWeeks: z.number(),
});

export type PublicCourse = z.infer<typeof PublicCourseSchema>;

function toPublicCourse(raw: Record<string, unknown>): PublicCourse {
  return PublicCourseSchema.parse(raw);
}

export async function getPublicCourses(): Promise<PublicCourse[]> {
  return apiList("/api/public/courses", toPublicCourse);
}

export interface EnrollmentRequestInput {
  fullName: string;
  email: string;
  phone?: string | null;
  courseId: string;
  message?: string | null;
}

export async function submitEnrollmentRequest(
  input: EnrollmentRequestInput,
): Promise<void> {
  await apiFetch("/api/public/enroll", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
