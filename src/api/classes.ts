import { supabase } from "../lib/supabase";

export type Class = {
  id: string;
  course_id: string;
  instructor_id: string;
  center_id: string;
  class_name: string;
  start_date: string;
  status: string;
  created_at: string;
};

export async function getClasses(): Promise<Class[]> {
  const { data, error } = await supabase.from("classes").select("*").order("start_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getClassesForCurrentUser(centerId: string): Promise<Class[]> {
  const { data, error } = await supabase
    .from("classes")
    .select("*")
    .eq("center_id", centerId)
    .order("start_date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createClass(cls: Omit<Class, "id" | "created_at">): Promise<Class> {
  const { data, error } = await supabase.from("classes").insert(cls).select().single();
  if (error) throw error;
  return data;
}

export async function updateClass(id: string, cls: Omit<Class, "id" | "created_at">): Promise<Class> {
  const { data, error } = await supabase.from("classes").update(cls).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
