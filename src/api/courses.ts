import { supabase } from "../lib/supabase";

export type Course = {
  id: string;
  title: string;
  description: string;
  level: string;
  duration_weeks: number;
  status: "draft" | "published";
  created_by: string;
  created_at: string;
};

export async function getCourses(): Promise<Course[]> {
  const { data, error } = await supabase.from("courses").select("*").order("title");
  if (error) throw error;
  return data ?? [];
}

export async function getCourseById(id: string): Promise<Course> {
  const { data, error } = await supabase.from("courses").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function createCourse(course: Omit<Course, "id" | "created_at">): Promise<Course> {
  const { data, error } = await supabase.from("courses").insert(course).select().single();
  if (error) throw error;
  return data;
}

export async function updateCourse(id: string, course: Omit<Course, "id" | "created_at">): Promise<Course> {
  const { data, error } = await supabase.from("courses").update(course).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
