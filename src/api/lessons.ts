import { supabase } from "../lib/supabase";

export type Lesson = {
  id: string;
  module_id: string;
  title: string;
  content_type: "video" | "doc" | "slide" | "link" | "text" | "code";
  content_url: string | null;
  content_body: string | null;
  week_number: number;
  sequence_order: number;
  created_at: string;
};

export async function getLessonsByModule(moduleId: string): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("module_id", moduleId)
    .order("sequence_order");
  if (error) throw error;
  return data ?? [];
}

export async function getLessonsByCourse(courseId: string): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*, modules!inner(course_id)")
    .eq("modules.course_id", courseId)
    .order("week_number")
    .order("sequence_order");
  if (error) throw error;
  return data ?? [];
}

export async function getLessonById(id: string): Promise<Lesson> {
  const { data, error } = await supabase.from("lessons").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function createLesson(lesson: Omit<Lesson, "id" | "created_at">): Promise<Lesson> {
  const { data, error } = await supabase.from("lessons").insert(lesson).select().single();
  if (error) throw error;
  return data;
}

export async function updateLesson(id: string, lesson: Partial<Omit<Lesson, "id" | "created_at">>): Promise<Lesson> {
  const { data, error } = await supabase.from("lessons").update(lesson).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteLesson(id: string): Promise<void> {
  const { error } = await supabase.from("lessons").delete().eq("id", id);
  if (error) throw error;
}
