import { apiFetch } from "../lib/apiFetch";

export type CreateUserInput = {
  email: string;
  password: string;
  fullName: string;
  role: "instructor" | "student";
  centerId: string;
};

export type CreatedUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  centerId: string;
};

export async function createUser(input: CreateUserInput): Promise<CreatedUser> {
  const data = await apiFetch<Record<string, unknown>>("/api/admin/create-user", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return {
    id: data.id as string,
    email: data.email as string,
    fullName: data.fullName as string,
    role: data.role as string,
    centerId: data.centerId as string,
  };
}
