import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLessonsByModule, getLessonById, createLesson, updateLesson, deleteLesson } from "@/api/lessons";

export function useLessons(moduleId: string | undefined) {
  return useQuery({
    queryKey: ["lessons", moduleId],
    queryFn: () => getLessonsByModule(moduleId!),
    enabled: !!moduleId,
  });
}

export function useLesson(id: string | undefined) {
  return useQuery({
    queryKey: ["lesson", id],
    queryFn: () => getLessonById(id!),
    enabled: !!id,
  });
}

export function useCreateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLesson,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["lessons", variables.module_id] });
    },
  });
}

export function useUpdateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateLesson>[1] }) => updateLesson(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
    },
  });
}

export function useDeleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLesson,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
    },
  });
}
