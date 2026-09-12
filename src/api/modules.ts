import { supabase } from "../lib/supabase";

export type Module = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sequence_order: number;
  created_at: string;
};

export async function getModulesByCourse(courseId: string): Promise<Module[]> {
  const { data, error } = await supabase
    .from("modules")
    .select("*")
    .eq("course_id", courseId)
    .order("sequence_order");
  if (error) throw error;
  return data ?? [];
}

export async function getModuleById(id: string): Promise<Module> {
  const { data, error } = await supabase.from("modules").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function createModule(module: Omit<Module, "id" | "created_at">): Promise<Module> {
  const { data, error } = await supabase.from("modules").insert(module).select().single();
  if (error) throw error;
  return data;
}

export async function updateModule(id: string, module: Partial<Omit<Module, "id" | "created_at">>): Promise<Module> {
  const { data, error } = await supabase.from("modules").update(module).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteModule(id: string): Promise<void> {
  const { error } = await supabase.from("modules").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderModules(modules: { id: string; sequence_order: number }[]): Promise<void> {
  const { error } = await supabase.from("modules").upsert(modules);
  if (error) throw error;
}
