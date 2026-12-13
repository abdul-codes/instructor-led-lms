import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { submissions, quizzes, type Question } from "../db/schema.js";
import { gradeQuiz } from "../lib/grading.js";
import type { Request, Response } from "express";

// A submission belongs to the caller when they are a student. Staff can read
// any submission; students may only read their own.
function canReadStudent(userId: string, role: string, studentId: string) {
  return role !== "student" || userId === studentId;
}

// Staff-only listing (guarded in the route): every attempt for a quiz.
export async function listByQuiz(req: Request, res: Response) {
  const data = await db
    .select()
    .from(submissions)
    .where(eq(submissions.quizId, req.params.quizId as string))
    .orderBy(desc(submissions.submittedAt));
  return res.json(data);
}

// Every attempt for one student. A student may only read their own history.
export async function listByStudent(req: Request, res: Response) {
  const studentId = req.params.studentId as string;
  if (!canReadStudent(req.user!.sub, req.user!.role, studentId)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const data = await db
    .select()
    .from(submissions)
    .where(eq(submissions.studentId, studentId))
    .orderBy(desc(submissions.submittedAt));
  return res.json(data);
}

// Returns the best attempt plus how many attempts exist, so the student UI can
// show "Best: 80% · 2 attempts" and offer a retake.
export async function checkExisting(req: Request, res: Response) {
  const quizId = req.params.quizId as string;
  const studentId = req.params.studentId as string;

  if (!canReadStudent(req.user!.sub, req.user!.role, studentId)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const rows = await db
    .select()
    .from(submissions)
    .where(
      and(
        eq(submissions.quizId, quizId),
        eq(submissions.studentId, studentId),
      ),
    )
    .orderBy(desc(submissions.score), desc(submissions.submittedAt));

  return res.json({
    exists: rows.length > 0,
    submission: rows[0] ?? null,
    attemptCount: rows.length,
  });
}

// Grade on the server. Clients never receive the answer key, so grading cannot
// be tampered with. Each submit creates a new attempt (retakes are allowed).
export async function submitQuiz(req: Request, res: Response) {
  try {
    const { answers } = z
      .object({ answers: z.record(z.string(), z.string()) })
      .parse(req.body);

    const studentId = req.user!.sub;
    const quizId = req.params.quizId as string;

    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    const quizQuestions = quiz.questions as Question[];
    const { score } = gradeQuiz(quizQuestions, answers);
    const passed = score >= quiz.passingScore;

    // Compute the next attempt number. A retry loop handles the rare race where
    // two submits land at the same time and collide on the unique index.
    let attemptNumber = 1;
    for (let i = 0; i < 3; i++) {
      const existing = await db
        .select({ attemptNumber: submissions.attemptNumber })
        .from(submissions)
        .where(
          and(
            eq(submissions.quizId, quizId),
            eq(submissions.studentId, studentId),
          ),
        );
      attemptNumber =
        existing.reduce((max, row) => Math.max(max, row.attemptNumber), 0) + 1;

      try {
        const [submission] = await db
          .insert(submissions)
          .values({
            quizId,
            studentId,
            attemptNumber,
            answers,
            score,
            passed,
            gradedAt: new Date(),
          })
          .returning();

        const results = quizQuestions.map((question) => ({
          questionId: question.id,
          correct:
            (answers[question.id] ?? "").trim().toLowerCase() ===
            question.correct_answer.trim().toLowerCase(),
        }));

        return res.status(201).json({ ...submission, results });
      } catch (err) {
        // 23505 = unique_violation: another attempt took this number, retry.
        const code = (err as { code?: string })?.code;
        if (code !== "23505" || i === 2) throw err;
      }
    }

    return res.status(500).json({ error: "Could not save submission" });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Submit quiz error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function gradeSubmission(req: Request, res: Response) {
  try {
    const { score } = z
      .object({ score: z.number().int().min(0).max(100) })
      .parse(req.body);

    const [existing] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, req.params.id as string))
      .limit(1);

    if (!existing) {
      return res.status(404).json({ error: "Submission not found" });
    }

    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, existing.quizId))
      .limit(1);

    const [submission] = await db
      .update(submissions)
      .set({
        score,
        passed: quiz ? score >= quiz.passingScore : existing.passed,
        gradedAt: new Date(),
      })
      .where(eq(submissions.id, existing.id))
      .returning();

    return res.json(submission);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
