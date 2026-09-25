import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export type QuestionType = "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";

export const QuestionSchema = z.object({
  id: z.string(),
  type: z.enum(["multiple_choice", "short_answer", "true_false", "fill_in_blank"]),
  question: z.string(),
  options: z.array(z.string()).optional(),
  correct_answer: z.string(),
  points: z.number(),
});

export type Question = z.infer<typeof QuestionSchema>;

export const QuizSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  title: z.string(),
  questions: z.array(QuestionSchema),
  passingScore: z.number(),
  timeLimit: z.number().nullable(),
  dueDate: z.string().nullable(),
  createdBy: z.string(),
  createdAt: z.string(),
});

export type Quiz = z.infer<typeof QuizSchema>;

function toQuiz(raw: Record<string, unknown>): Quiz {
  return QuizSchema.parse(raw);
}

export async function getQuizzesByModule(moduleId: string): Promise<Quiz[]> {
  return apiList(`/api/modules/${moduleId}/quizzes`, toQuiz);
}

export async function getQuizById(id: string): Promise<Quiz> {
  const data = await apiFetch<Record<string, unknown>>(`/api/quizzes/${id}`);
  return toQuiz(data);
}

export async function createQuiz(quiz: Omit<Quiz, "id" | "createdAt">): Promise<Quiz> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/modules/${quiz.moduleId}/quizzes`,
    {
      method: "POST",
      body: JSON.stringify(quiz),
    },
  );
  return toQuiz(data);
}

export async function updateQuiz(id: string, quiz: Partial<Omit<Quiz, "id" | "createdAt">>): Promise<Quiz> {
  const data = await apiFetch<Record<string, unknown>>(`/api/quizzes/${id}`, {
    method: "PUT",
    body: JSON.stringify(quiz),
  });
  return toQuiz(data);
}

export async function deleteQuiz(id: string): Promise<void> {
  await apiFetch(`/api/quizzes/${id}`, { method: "DELETE" });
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
