import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const EnrollmentSchema = z.object({
  id: z.string(),
  classId: z.string(),
  studentId: z.string(),
  status: z.enum(["active", "dropped", "completed"]),
  enrolledAt: z.string(),
});

export type Enrollment = z.infer<typeof EnrollmentSchema>;

function toEnrollment(raw: Record<string, unknown>): Enrollment {
  return EnrollmentSchema.parse(raw);
}

export async function getEnrollments(): Promise<Enrollment[]> {
  return apiList("/api/enrollments", toEnrollment);
}

export async function getEnrollmentsForStudent(studentId: string): Promise<Enrollment[]> {
  return apiList(`/api/enrollments/student/${studentId}`, toEnrollment);
}

export async function getEnrollmentsForClass(classId: string): Promise<Enrollment[]> {
  return apiList(`/api/enrollments/class/${classId}`, toEnrollment);
}

export async function createEnrollment(enrollment: Omit<Enrollment, "id" | "enrolledAt">): Promise<Enrollment> {
  const data = await apiFetch<Record<string, unknown>>("/api/enrollments", {
    method: "POST",
    body: JSON.stringify(enrollment),
  });
  return toEnrollment(data);
}

export async function updateEnrollment(id: string, updates: Partial<Omit<Enrollment, "id" | "enrolledAt">>): Promise<Enrollment> {
  const data = await apiFetch<Record<string, unknown>>(`/api/enrollments/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
  return toEnrollment(data);
}
