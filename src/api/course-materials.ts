import { supabase } from "../lib/supabase";

export type CourseMaterial = {
  id: string;
  class_id: string;
  week_number: number;
  title: string;
  file_url: string;
  material_type: "pdf" | "video" | "slide" | "document" | "link";
  uploaded_by: string;
  uploaded_at: string;
};

export async function getMaterialsByClass(classId: string): Promise<CourseMaterial[]> {
  const { data, error } = await supabase
    .from("course_materials")
    .select("*")
    .eq("class_id", classId)
    .order("week_number")
    .order("uploaded_at");
  if (error) throw error;
  return data ?? [];
}

export async function getMaterialsByClassAndWeek(classId: string, weekNumber: number): Promise<CourseMaterial[]> {
  const { data, error } = await supabase
    .from("course_materials")
    .select("*")
    .eq("class_id", classId)
    .eq("week_number", weekNumber)
    .order("uploaded_at");
  if (error) throw error;
  return data ?? [];
}

export async function createMaterial(material: Omit<CourseMaterial, "id" | "uploaded_at">): Promise<CourseMaterial> {
  const { data, error } = await supabase.from("course_materials").insert(material).select().single();
  if (error) throw error;
  return data;
}

export async function deleteMaterial(id: string): Promise<void> {
  const { error } = await supabase.from("course_materials").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadFile(bucket: string, path: string, file: File): Promise<string> {
  const { error } = await supabase.storage.from(bucket).upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
