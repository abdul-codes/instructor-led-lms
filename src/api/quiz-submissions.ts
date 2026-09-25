import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const QuizSubmissionSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  studentId: z.string(),
  answers: z.record(z.string(), z.string()),
  score: z.number(),
  passed: z.boolean(),
  submittedAt: z.string(),
});

export type QuizSubmission = z.infer<typeof QuizSubmissionSchema>;

function toQuizSubmission(raw: Record<string, unknown>): QuizSubmission {
  return QuizSubmissionSchema.parse(raw);
}

export async function getSubmissionsByQuiz(quizId: string): Promise<QuizSubmission[]> {
  return apiList(`/api/submissions/quiz/${quizId}`, toQuizSubmission);
}

export async function getSubmissionsByStudent(studentId: string): Promise<QuizSubmission[]> {
  return apiList(`/api/submissions/student/${studentId}`, toQuizSubmission);
}

export async function getSubmissionsByQuizAndStudent(quizId: string, studentId: string): Promise<QuizSubmission[]> {
  const data = await apiFetch<{ exists: boolean; submission: Record<string, unknown> | null }>(
    `/api/submissions/quiz/${quizId}/check/${studentId}`,
  );
  if (!data.exists || !data.submission) return [];
  return [toQuizSubmission(data.submission)];
}

export async function createSubmission(submission: { quizId: string; studentId: string; answers: Record<string, string> }): Promise<QuizSubmission> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/submissions/quiz/${submission.quizId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ answers: submission.answers }),
    },
  );
  return toQuizSubmission(data);
}
