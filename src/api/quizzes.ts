import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export type QuestionType = "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";

const questionTypeSchema = z.enum([
  "multiple_choice",
  "short_answer",
  "true_false",
  "fill_in_blank",
]);

// Wire format: questions are stored and returned with snake_case fields.
const RawQuestionSchema = z.object({
  id: z.string(),
  type: questionTypeSchema,
  question: z.string(),
  options: z.array(z.string()).optional(),
  correct_answer: z.string(),
  points: z.number(),
});

// App-facing shape (camelCase).
export const QuestionSchema = z.object({
  id: z.string(),
  type: questionTypeSchema,
  question: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  points: z.number(),
});

export type Question = z.infer<typeof QuestionSchema>;

function toQuestion(raw: unknown): Question {
  const q = RawQuestionSchema.parse(raw);
  return {
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options,
    correctAnswer: q.correct_answer,
    points: q.points,
  };
}

function fromQuestion(q: Question) {
  return {
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options,
    correct_answer: q.correctAnswer,
    points: q.points,
  };
}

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
  const rawQuestions = Array.isArray(raw.questions) ? raw.questions : [];
  return QuizSchema.parse({ ...raw, questions: rawQuestions.map(toQuestion) });
}

function serializeInput(input: Partial<Omit<Quiz, "id" | "createdAt">>) {
  const { questions, ...rest } = input;
  return {
    ...rest,
    ...(questions ? { questions: questions.map(fromQuestion) } : {}),
  };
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
      body: JSON.stringify(serializeInput(quiz)),
    },
  );
  return toQuiz(data);
}

export async function updateQuiz(id: string, quiz: Partial<Omit<Quiz, "id" | "createdAt">>): Promise<Quiz> {
  const data = await apiFetch<Record<string, unknown>>(`/api/quizzes/${id}`, {
    method: "PUT",
    body: JSON.stringify(serializeInput(quiz)),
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
    const correctAnswer = question.correctAnswer.trim().toLowerCase();

    if (userAnswer === correctAnswer) {
      totalScore += question.points;
    }
  }

  return maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
}
