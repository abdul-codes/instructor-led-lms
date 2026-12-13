import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { lessons, modules } from "../db/schema.js";
import { generateQuizQuestions, type GenerateQuizInput } from "../lib/ai.js";
import type { Request, Response } from "express";

const generateQuizSchema = z.object({
  title: z.string().min(1),
  moduleId: z.string().uuid(),
  questionCount: z.number().int().min(1).max(20).default(10),
  questionTypes: z
    .array(z.enum(["multiple_choice", "short_answer", "true_false", "fill_in_blank"]))
    .min(1)
    .default(["multiple_choice", "true_false", "short_answer"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
});

export async function generateQuiz(req: Request, res: Response) {
  try {
    const input = generateQuizSchema.parse(req.body);

    // Verify the module exists
    const [mod] = await db
      .select()
      .from(modules)
      .where(eq(modules.id, input.moduleId))
      .limit(1);

    if (!mod) {
      return res.status(404).json({ error: "Module not found" });
    }

    // Fetch all lessons for this module
    const moduleLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.moduleId, input.moduleId));

    if (moduleLessons.length === 0) {
      return res
        .status(400)
        .json({ error: "No lessons found for this module. Add lessons before generating questions." });
    }

    // Build the lesson content for the AI
    const lessonContent: GenerateQuizInput["lessonContent"] = moduleLessons.map((l) => ({
      title: l.title,
      contentBody: l.contentBody,
      contentType: l.contentType,
    }));

    // Generate questions via AI
    const questions = await generateQuizQuestions({
      title: input.title,
      lessonContent,
      questionCount: input.questionCount,
      questionTypes: input.questionTypes,
      difficulty: input.difficulty,
    });

    return res.json({ questions });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("AI quiz generation error:", err);
    return res.status(500).json({
      error: "Failed to generate questions",
      details: err instanceof Error ? err.message : "Unknown error",
    });
  }
}
