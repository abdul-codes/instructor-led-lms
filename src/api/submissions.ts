import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const SubmissionSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  studentId: z.string(),
  answers: z.record(z.string(), z.string()),
  score: z.number().nullable(),
  submittedAt: z.string(),
  gradedAt: z.string().nullable(),
});

export type Submission = z.infer<typeof SubmissionSchema>;

function toSubmission(raw: Record<string, unknown>): Submission {
  return SubmissionSchema.parse(raw);
}

export async function getSubmissionsByQuiz(quizId: string): Promise<Submission[]> {
  return apiList(`/api/submissions/quiz/${quizId}`, toSubmission);
}

export async function getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
  return apiList(`/api/submissions/student/${studentId}`, toSubmission);
}

export async function getSubmission(quizId: string, studentId: string): Promise<Submission | null> {
  const data = await apiFetch<{ exists: boolean; submission: Record<string, unknown> | null }>(
    `/api/submissions/quiz/${quizId}/check/${studentId}`,
  );
  if (!data.exists || !data.submission) return null;
  return toSubmission(data.submission);
}

export async function createSubmission(submission: { quizId: string; studentId: string; answers: Record<string, string> }): Promise<Submission> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/submissions/quiz/${submission.quizId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ answers: submission.answers }),
    },
  );
  return toSubmission(data);
}

export async function updateSubmission(id: string, updates: { score: number }): Promise<Submission> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/submissions/${id}/grade`,
    {
      method: "PUT",
      body: JSON.stringify(updates),
    },
  );
  return toSubmission(data);
}
