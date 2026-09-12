import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMaterialsByClass, createMaterial, deleteMaterial } from "@/api/course-materials";

export function useMaterials(classId: string | undefined) {
  return useQuery({
    queryKey: ["materials", classId],
    queryFn: () => getMaterialsByClass(classId!),
    enabled: !!classId,
  });
}

export function useCreateMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMaterial,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["materials", variables.class_id] });
    },
  });
}

export function useDeleteMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMaterial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
    },
  });
}
