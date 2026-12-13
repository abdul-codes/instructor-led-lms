import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const SubmissionSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  studentId: z.string(),
  attemptNumber: z.number(),
  answers: z.record(z.string(), z.string()),
  score: z.number().nullable(),
  passed: z.boolean().nullable(),
  submittedAt: z.string(),
  gradedAt: z.string().nullable(),
});

export type Submission = z.infer<typeof SubmissionSchema>;

export type SubmissionResult = {
  questionId: string;
  correct: boolean;
};

export type SubmissionWithResults = Submission & { results: SubmissionResult[] };

export type AttemptSummary = {
  best: Submission | null;
  attemptCount: number;
};

function toSubmission(raw: Record<string, unknown>): Submission {
  return SubmissionSchema.parse(raw);
}

// Staff view: every attempt for a quiz.
export async function getSubmissionsByQuiz(quizId: string): Promise<Submission[]> {
  return apiList(`/api/submissions/quiz/${quizId}`, toSubmission);
}

// Student view: every attempt for a student (self, or any student for staff).
export async function getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
  return apiList(`/api/submissions/student/${studentId}`, toSubmission);
}

// Best attempt plus the attempt count, used to show "Best: 80% · 2 attempts".
export async function getAttemptSummary(
  quizId: string,
  studentId: string,
): Promise<AttemptSummary> {
  const data = await apiFetch<{
    exists: boolean;
    submission: Record<string, unknown> | null;
    attemptCount: number;
  }>(`/api/submissions/quiz/${quizId}/check/${studentId}`);

  return {
    best: data.exists && data.submission ? toSubmission(data.submission) : null,
    attemptCount: data.attemptCount ?? 0,
  };
}

export async function createSubmission(submission: {
  quizId: string;
  studentId: string;
  answers: Record<string, string>;
}): Promise<SubmissionWithResults> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/submissions/quiz/${submission.quizId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ answers: submission.answers }),
    },
  );

  const { results, ...raw } = data;
  return {
    ...toSubmission(raw),
    results: Array.isArray(results)
      ? (results as SubmissionResult[])
      : [],
  };
}

export async function updateSubmission(
  id: string,
  updates: { score: number },
): Promise<Submission> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/submissions/${id}/grade`,
    {
      method: "PUT",
      body: JSON.stringify(updates),
    },
  );
  return toSubmission(data);
}
