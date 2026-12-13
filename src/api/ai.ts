const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export interface GenerateQuizRequest {
  title: string;
  moduleId: string;
  questionCount: number;
  questionTypes: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface GeneratedQuestion {
  id: string;
  type: "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";
  question: string;
  options?: string[];
  correctAnswer: string;
  points: number;
}

// The API returns question fields in snake_case.
interface RawGeneratedQuestion {
  id: string;
  type: GeneratedQuestion["type"];
  question: string;
  options?: string[];
  correct_answer: string;
  points: number;
}

// Generate quiz questions via AI
export async function generateQuizQuestions(
  input: GenerateQuizRequest,
): Promise<{ questions: GeneratedQuestion[] }> {
  const token = localStorage.getItem("access_token");

  const res = await fetch(`${API_URL}/api/ai/generate-quiz`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || error.details || "Failed to generate questions");
  }

  const data = (await res.json()) as { questions: RawGeneratedQuestion[] };
  return {
    questions: data.questions.map((q) => ({
      id: q.id,
      type: q.type,
      question: q.question,
      options: q.options,
      correctAnswer: q.correct_answer,
      points: q.points,
    })),
  };
}
