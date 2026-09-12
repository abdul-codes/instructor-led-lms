import { supabase } from "../lib/supabase";

export type QuizSubmission = {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: Record<string, string>;
  score: number;
  passed: boolean;
  submitted_at: string;
};

export async function getSubmissionsByQuiz(quizId: string): Promise<QuizSubmission[]> {
  const { data, error } = await supabase
    .from("quiz_submissions")
    .select("*")
    .eq("quiz_id", quizId)
    .order("submitted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSubmissionsByStudent(studentId: string): Promise<QuizSubmission[]> {
  const { data, error } = await supabase
    .from("quiz_submissions")
    .select("*")
    .eq("student_id", studentId)
    .order("submitted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSubmissionsByQuizAndStudent(quizId: string, studentId: string): Promise<QuizSubmission[]> {
  const { data, error } = await supabase
    .from("quiz_submissions")
    .select("*")
    .eq("quiz_id", quizId)
    .eq("student_id", studentId)
    .order("submitted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createSubmission(submission: Omit<QuizSubmission, "id" | "submitted_at">): Promise<QuizSubmission> {
  const { data, error } = await supabase
    .from("quiz_submissions")
    .insert(submission)
    .select()
    .single();
  if (error) throw error;
  return data;
}
