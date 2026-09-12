import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getClasses, getClassesForCurrentUser, createClass, updateClass } from "@/api/classes";

export function useClasses() {
  return useQuery({
    queryKey: ["classes"],
    queryFn: getClasses,
  });
}

export function useClassesByCenter(centerId: string | undefined) {
  return useQuery({
    queryKey: ["classes", centerId],
    queryFn: () => getClassesForCurrentUser(centerId!),
    enabled: !!centerId,
  });
}

export function useCreateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createClass,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
    },
  });
}

export function useUpdateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateClass>[1] }) => updateClass(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
    },
  });
}
