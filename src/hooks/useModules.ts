import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getModulesByCourse, createModule, updateModule, deleteModule, reorderModules } from "@/api/modules";

export function useModules(courseId: string | undefined) {
  return useQuery({
    queryKey: ["modules", courseId],
    queryFn: () => getModulesByCourse(courseId!),
    enabled: !!courseId,
  });
}

export function useCreateModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createModule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["modules", variables.course_id] });
    },
  });
}

export function useUpdateModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateModule>[1] }) => updateModule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteModule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });
}

export function useReorderModules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reorderModules,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });
}
