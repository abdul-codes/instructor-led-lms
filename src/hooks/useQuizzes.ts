import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQuizzesByModule, createQuiz, updateQuiz, deleteQuiz } from "@/api/quizzes";

export function useQuizzes(moduleId: string | undefined) {
  return useQuery({
    queryKey: ["quizzes", moduleId],
    queryFn: () => getQuizzesByModule(moduleId!),
    enabled: !!moduleId,
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createQuiz,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes", variables.module_id] });
    },
  });
}

export function useUpdateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateQuiz>[1] }) => updateQuiz(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes", variables.data?.module_id] });
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
    },
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteQuiz,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
    },
  });
}
