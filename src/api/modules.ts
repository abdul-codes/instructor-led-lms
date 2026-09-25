import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const ModuleSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  sequenceOrder: z.number(),
  createdAt: z.string(),
});

export type Module = z.infer<typeof ModuleSchema>;

function toModule(raw: Record<string, unknown>): Module {
  return ModuleSchema.parse(raw);
}

export async function getModulesByCourse(courseId: string): Promise<Module[]> {
  return apiList(`/api/courses/${courseId}/modules`, toModule);
}

export async function getModuleById(id: string): Promise<Module> {
  const data = await apiFetch<Record<string, unknown>>(`/api/modules/${id}`);
  return toModule(data);
}

export async function createModule(module: Omit<Module, "id" | "createdAt">): Promise<Module> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/courses/${module.courseId}/modules`,
    {
      method: "POST",
      body: JSON.stringify({
        title: module.title,
        description: module.description,
        sequenceOrder: module.sequenceOrder,
      }),
    },
  );
  return toModule(data);
}

export async function updateModule(id: string, module: Partial<Omit<Module, "id" | "createdAt">>): Promise<Module> {
  const body: Record<string, unknown> = {};
  if (module.title !== undefined) body.title = module.title;
  if (module.description !== undefined) body.description = module.description;
  if (module.sequenceOrder !== undefined) body.sequenceOrder = module.sequenceOrder;

  const data = await apiFetch<Record<string, unknown>>(`/api/modules/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return toModule(data);
}

export async function deleteModule(id: string): Promise<void> {
  await apiFetch(`/api/modules/${id}`, { method: "DELETE" });
}

export async function reorderModules(modules: { id: string; sequenceOrder: number }[]): Promise<void> {
  await apiFetch("/api/modules/reorder/all", {
    method: "PUT",
    body: JSON.stringify({ modules }),
  });
}
