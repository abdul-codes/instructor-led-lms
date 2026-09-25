import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const ProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: z.enum(["admin", "instructor", "student"]),
  centerId: z.string(),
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
