import { supabase } from "../lib/supabase";

export type Submission = {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: Record<string, string>;
  score: number | null;
  submitted_at: string;
  graded_at: string | null;
};

export async function getSubmissionsByQuiz(quizId: string): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("quiz_id", quizId)
    .order("submitted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("student_id", studentId)
    .order("submitted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSubmission(quizId: string, studentId: string): Promise<Submission | null> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("quiz_id", quizId)
    .eq("student_id", studentId)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data;
}

export async function createSubmission(submission: Omit<Submission, "id" | "submitted_at" | "graded_at">): Promise<Submission> {
  const { data, error } = await supabase.from("submissions").insert(submission).select().single();
  if (error) throw error;
  return data;
}

export async function updateSubmission(id: string, updates: Partial<Pick<Submission, "score" | "graded_at">>): Promise<Submission> {
  const { data, error } = await supabase.from("submissions").update(updates).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
