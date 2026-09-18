import OpenAI from "openai";

// Provider configuration — swap via AI_PROVIDER env var
const PROVIDERS: Record<string, { baseURL: string; model: string }> = {
  mimo: {
    baseURL: "https://api.mimo.mi.com/v1",
    model: "mimo-v2.5",
  },
  deepseek: {
    baseURL: "https://api.deepseek.com",
    model: "deepseek-v4-flash",
  },
  openai: {
    baseURL: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
};

const providerName = process.env.AI_PROVIDER || "mimo";
const provider = PROVIDERS[providerName] || PROVIDERS.mimo;
const model = process.env.AI_MODEL || provider.model;

const client = new OpenAI({
  apiKey: process.env.AI_API_KEY,
  baseURL: provider.baseURL,
});

export interface GenerateQuizInput {
  title: string;
  lessonContent: Array<{
    title: string;
    contentBody: string | null;
    contentType: string;
  }>;
  questionCount: number;
  questionTypes: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface GeneratedQuestion {
  id: string;
  type: "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";
  question: string;
  options?: string[];
  correct_answer: string;
  points: number;
}

// Format lesson content into a readable block for the prompt
function formatLessons(lessons: GenerateQuizInput["lessonContent"]): string {
  return lessons
    .map(
      (l, i) =>
        `Lesson ${i + 1}: ${l.title}\nType: ${l.contentType}\nContent: ${l.contentBody || "(no text content — this is a video/slide resource)"}`,
    )
    .join("\n\n");
}

// Build the system + user prompt for quiz generation
function buildPrompt(input: GenerateQuizInput): { system: string; user: string } {
  const system = `You are an expert quiz maker for an instructor-led Learning Management System (LMS).

Your task: generate high-quality quiz questions based on the provided lesson content.

STRICT RULES:
- Generate EXACTLY ${input.questionCount} questions.
- Mix these question types: ${input.questionTypes.join(", ")}.
- Difficulty level: ${input.difficulty}.
- Each question must have a clear, unambiguous correct answer based on the lesson content.
- For multiple_choice: EXACTLY 4 options, only one correct. Vary the distractors to be plausible.
- For true_false: correct_answer must be exactly "True" or "False".
- For short_answer: correct_answer is the expected response (keep it concise).
- For fill_in_blank: correct_answer is the missing word/phrase. Use "___" in the question to mark the blank.
- Assign 1 point per question.
- Do NOT reference information outside the provided lessons.
- Questions should test understanding and application, not just memorization.

Return ONLY a valid JSON object with a single "questions" key containing the array. No markdown, no explanation.`;

  const user = `Quiz Title: ${input.title}

LESSON CONTENT:
${formatLessons(input.lessonContent)}

Generate ${input.questionCount} questions in this exact JSON format:
{
  "questions": [
    {
      "id": "random-uuid-string",
      "type": "multiple_choice",
      "question": "What is...?",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "B",
      "points": 1
    }
  ]
}`;

  return { system, user };
}

// Parse and validate the AI response into Question[]
function parseResponse(content: string): GeneratedQuestion[] {
  // Strip markdown code fences if present
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  const questions = parsed.questions || parsed;

  if (!Array.isArray(questions)) {
    throw new Error("AI response is not an array of questions");
  }

  // Validate each question
  return questions.map((q: Record<string, unknown>, i: number) => {
    if (!q.type || !q.question || !q.correct_answer) {
      throw new Error(`Question ${i + 1} is missing required fields`);
    }

    const validTypes = ["multiple_choice", "short_answer", "true_false", "fill_in_blank"];
    if (!validTypes.includes(q.type as string)) {
      throw new Error(`Question ${i + 1} has invalid type: ${q.type}`);
    }

    const question: GeneratedQuestion = {
      id: (q.id as string) || crypto.randomUUID(),
      type: q.type as GeneratedQuestion["type"],
      question: q.question as string,
      correct_answer: q.correct_answer as string,
      points: (q.points as number) || 1,
    };

    if (q.type === "multiple_choice" && Array.isArray(q.options)) {
      question.options = q.options as string[];
    }

    return question;
  });
}

// Main function: generate quiz questions from lesson content
export async function generateQuizQuestions(
  input: GenerateQuizInput,
): Promise<GeneratedQuestion[]> {
  const { system, user } = buildPrompt(input);

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI returned empty response");
  }

  return parseResponse(content);
}
