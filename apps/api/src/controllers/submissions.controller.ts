import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { submissions, quizzes, type Question } from "../db/schema.js";
import { gradeQuiz } from "../lib/grading.js";
import type { Request, Response } from "express";

export async function listByQuiz(req: Request, res: Response) {
  const data = await db
    .select()
    .from(submissions)
    .where(eq(submissions.quizId, req.params.quizId as string))
    .orderBy(desc(submissions.submittedAt));
  return res.json(data);
}

export async function listByStudent(req: Request, res: Response) {
  const data = await db
    .select()
    .from(submissions)
    .where(eq(submissions.studentId, req.params.studentId as string))
    .orderBy(desc(submissions.submittedAt));
  return res.json(data);
}

export async function checkExisting(req: Request, res: Response) {
  const [existing] = await db
    .select()
    .from(submissions)
    .where(
      and(
        eq(submissions.quizId, req.params.quizId as string),
        eq(submissions.studentId, req.params.studentId as string),
      ),
    )
    .limit(1);

  return res.json({ exists: !!existing, submission: existing || null });
}

export async function submitQuiz(req: Request, res: Response) {
  try {
    const { answers } = z
      .object({ answers: z.record(z.string(), z.string()) })
      .parse(req.body);

    const studentId = req.user!.sub;
    const quizId = req.params.quizId as string;

    // Check for existing submission
    const [existing] = await db
      .select()
      .from(submissions)
      .where(
        and(
          eq(submissions.quizId, quizId),
          eq(submissions.studentId, studentId),
        ),
      )
      .limit(1);

    if (existing) {
      return res.status(409).json({ error: "Already submitted" });
    }

    // Get quiz for grading
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    // Grade server-side
    const quizQuestions = quiz.questions as Question[];
    const { score, passed: _passed } = gradeQuiz(quizQuestions, answers);
    const passed = score >= quiz.passingScore;

    // Store graded submission
    const [submission] = await db
      .insert(submissions)
      .values({
        quizId,
        studentId,
        answers,
        score,
        passed,
        gradedAt: new Date(),
      })
      .returning();

    return res.status(201).json(submission);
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
    const { score } = z.object({ score: z.number().int().min(0).max(100) }).parse(req.body);

    const [submission] = await db
      .update(submissions)
      .set({ score, gradedAt: new Date() })
      .where(eq(submissions.id, req.params.id as string))
      .returning();

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }
    return res.json(submission);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
