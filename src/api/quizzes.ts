import { supabase } from "../lib/supabase";

export type QuestionType = "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";

export type Question = {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correct_answer: string;
  points: number;
};

export type Quiz = {
  id: string;
  module_id: string;
  title: string;
  questions: Question[];
  passing_score: number;
  time_limit: number | null;
  due_date: string | null;
  created_by: string;
  created_at: string;
};

export async function getQuizzesByModule(moduleId: string): Promise<Quiz[]> {
  const { data, error } = await supabase
    .from("quizzes")
    .select("*")
    .eq("module_id", moduleId)
    .order("created_at");
  if (error) throw error;
  return data ?? [];
}

export async function getQuizById(id: string): Promise<Quiz> {
  const { data, error } = await supabase.from("quizzes").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function createQuiz(quiz: Omit<Quiz, "id" | "created_at">): Promise<Quiz> {
  const { data, error } = await supabase.from("quizzes").insert(quiz).select().single();
  if (error) throw error;
  return data;
}

export async function updateQuiz(id: string, quiz: Partial<Omit<Quiz, "id" | "created_at">>): Promise<Quiz> {
  const { data, error } = await supabase.from("quizzes").update(quiz).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteQuiz(id: string): Promise<void> {
  const { error } = await supabase.from("quizzes").delete().eq("id", id);
  if (error) throw error;
}

export function gradeQuiz(quiz: Quiz, answers: Record<string, string>): number {
  let totalScore = 0;
  let maxScore = 0;

  for (const question of quiz.questions) {
    maxScore += question.points;
    const userAnswer = answers[question.id]?.trim().toLowerCase() ?? "";
    const correctAnswer = question.correct_answer.trim().toLowerCase();

    if (userAnswer === correctAnswer) {
      totalScore += question.points;
    }
  }

  return maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
}
