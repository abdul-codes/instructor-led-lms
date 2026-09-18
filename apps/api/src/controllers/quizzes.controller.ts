import { eq, asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { quizzes, type Question } from "../db/schema.js";
import { gradeQuiz } from "../lib/grading.js";
import type { Request, Response } from "express";

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(["multiple_choice", "short_answer", "true_false", "fill_in_blank"]),
  question: z.string(),
  options: z.array(z.string()).optional(),
  correct_answer: z.string(),
  points: z.number().int().positive(),
});

const quizSchema = z.object({
  title: z.string().min(1),
  questions: z.array(questionSchema),
  passingScore: z.number().int().min(0).max(100),
  timeLimit: z.number().int().positive().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  createdBy: z.string().uuid(),
});

export async function listQuizzes(req: Request, res: Response) {
  const data = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.moduleId, req.params.moduleId as string))
    .orderBy(asc(quizzes.createdAt));
  return res.json(data);
}

export async function getQuiz(req: Request, res: Response) {
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.id, req.params.id as string))
    .limit(1);

  if (!quiz) {
    return res.status(404).json({ error: "Quiz not found" });
  }
  return res.json(quiz);
}

export async function createQuiz(req: Request, res: Response) {
  try {
    const data = quizSchema.parse(req.body);
    const [quiz] = await db
      .insert(quizzes)
      .values({ ...data, moduleId: req.params.moduleId as string })
      .returning();
    return res.status(201).json(quiz);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateQuiz(req: Request, res: Response) {
  try {
    const data = quizSchema.partial().parse(req.body);
    const [quiz] = await db
      .update(quizzes)
      .set(data)
      .where(eq(quizzes.id, req.params.id as string))
      .returning();

    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }
    return res.json(quiz);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteQuiz(req: Request, res: Response) {
  const [deleted] = await db
    .delete(quizzes)
    .where(eq(quizzes.id, req.params.id as string))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Quiz not found" });
  }
  return res.json({ success: true });
}

// Re-export gradeQuiz for backward compatibility
export { gradeQuiz };
