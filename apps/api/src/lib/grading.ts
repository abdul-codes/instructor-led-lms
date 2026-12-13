import type { Question } from "../db/schema.js";

// Server-side quiz grading logic
export function gradeQuiz(
  quizQuestions: Question[],
  answers: Record<string, string>,
): { score: number; passed: boolean } {
  let totalScore = 0;
  let maxScore = 0;

  for (const q of quizQuestions) {
    maxScore += q.points;
    const studentAnswer = answers[q.id]?.trim().toLowerCase() || "";
    const correctAnswer = q.correct_answer.trim().toLowerCase();

    if (studentAnswer === correctAnswer) {
      totalScore += q.points;
    }
  }

  const score = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  return { score, passed: false }; // passed is set by caller based on passingScore
}
