import { supabase } from "../lib/supabase";

export type Enrollment = {
  id: string;
  class_id: string;
  student_id: string;
  status: "active" | "dropped" | "completed";
  enrolled_at: string;
};

export async function getEnrollmentsForStudent(studentId: string): Promise<Enrollment[]> {
  const { data, error } = await supabase
    .from("class_enrollments")
    .select("*")
    .eq("student_id", studentId)
    .order("enrolled_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getEnrollmentsForClass(classId: string): Promise<Enrollment[]> {
  const { data, error } = await supabase
    .from("class_enrollments")
    .select("*")
    .eq("class_id", classId)
    .order("enrolled_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createEnrollment(enrollment: Omit<Enrollment, "id" | "enrolled_at">): Promise<Enrollment> {
  const { data, error } = await supabase.from("class_enrollments").insert(enrollment).select().single();
  if (error) throw error;
  return data;
}

export async function updateEnrollment(id: string, data: Partial<Omit<Enrollment, "id" | "enrolled_at">>): Promise<Enrollment> {
  const { data: updated, error } = await supabase.from("class_enrollments").update(data).eq("id", id).select().single();
  if (error) throw error;
  return updated;
}

export async function getEnrollments(): Promise<Enrollment[]> {
  const { data, error } = await supabase
    .from("class_enrollments")
    .select("*")
    .order("enrolled_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
