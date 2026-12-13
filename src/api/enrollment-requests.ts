import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const EnrollmentRequestSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  message: z.string().nullable(),
  status: z.enum(["pending", "approved", "rejected"]),
  courseId: z.string(),
  courseTitle: z.string().nullable(),
  studentId: z.string().nullable(),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
});

export type EnrollmentRequest = z.infer<typeof EnrollmentRequestSchema>;

function toRequest(raw: Record<string, unknown>): EnrollmentRequest {
  return EnrollmentRequestSchema.parse(raw);
}

export async function getEnrollmentRequests(): Promise<EnrollmentRequest[]> {
  return apiList("/api/enrollment-requests", toRequest);
}

export async function approveEnrollmentRequest(
  id: string,
  classId: string,
): Promise<{ studentId: string; inviteUrl: string }> {
  return apiFetch(`/api/enrollment-requests/${id}/approve`, {
    method: "POST",
    body: JSON.stringify({ classId }),
  });
}

export async function rejectEnrollmentRequest(id: string): Promise<void> {
  await apiFetch(`/api/enrollment-requests/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}
