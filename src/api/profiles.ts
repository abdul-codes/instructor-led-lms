import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const ProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: z.enum(["admin", "instructor", "student"]),
  // Admins (and users created before a center existed) have no center.
  centerId: z.string().nullable(),
  status: z.string(),
  createdAt: z.string(),
});

export type Profile = z.infer<typeof ProfileSchema>;

function toProfile(raw: Record<string, unknown>): Profile {
  return ProfileSchema.parse(raw);
}

export async function getProfiles(): Promise<Profile[]> {
  return apiList("/api/profiles", toProfile);
}

export async function updateMyProfile(fullName: string): Promise<Profile> {
  const data = await apiFetch<Record<string, unknown>>("/api/profiles/me", {
    method: "PATCH",
    body: JSON.stringify({ fullName }),
  });
  return toProfile(data);
}

export async function getProfilesByCenter(centerId: string): Promise<Profile[]> {
  return apiList(`/api/profiles/center/${centerId}`, toProfile);
}

export async function getInstructorsByCenter(centerId: string): Promise<Profile[]> {
  return apiList(`/api/profiles/center/${centerId}/instructors`, toProfile);
}

export async function getStudentsByCenter(centerId: string): Promise<Profile[]> {
  return apiList(`/api/profiles/center/${centerId}/students`, toProfile);
}

export async function getStudents(): Promise<Profile[]> {
  return apiList("/api/profiles/students", toProfile);
}
