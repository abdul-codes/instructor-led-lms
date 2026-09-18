import { useMutation } from "@tanstack/react-query";
import { generateQuizQuestions, type GenerateQuizRequest } from "@/api/ai";

// Mutation hook for AI quiz generation
export function useGenerateQuiz() {
  return useMutation({
    mutationFn: (input: GenerateQuizRequest) => generateQuizQuestions(input),
  });
}
