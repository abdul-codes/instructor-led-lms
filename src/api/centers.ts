import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const CenterSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  phone: z.string(),
  createdAt: z.string(),
});

export type Center = z.infer<typeof CenterSchema>;

function toCenter(raw: Record<string, unknown>): Center {
  return CenterSchema.parse(raw);
}

export async function getCenters(): Promise<Center[]> {
  return apiList("/api/centers", toCenter);
}

export async function getCenterById(id: string): Promise<Center> {
  const data = await apiFetch<Record<string, unknown>>(`/api/centers/${id}`);
  return toCenter(data);
}

export async function createCenter(center: Omit<Center, "id" | "createdAt">): Promise<Center> {
  const data = await apiFetch<Record<string, unknown>>("/api/centers", {
    method: "POST",
    body: JSON.stringify(center),
  });
  return toCenter(data);
}

export async function updateCenter(id: string, center: Omit<Center, "id" | "createdAt">): Promise<Center> {
  const data = await apiFetch<Record<string, unknown>>(`/api/centers/${id}`, {
    method: "PUT",
    body: JSON.stringify(center),
  });
  return toCenter(data);
}
