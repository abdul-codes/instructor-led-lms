import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCenters, createCenter, updateCenter } from "@/api/centers";

export function useCenters() {
  return useQuery({
    queryKey: ["centers"],
    queryFn: getCenters,
  });
}

export function useCreateCenter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCenter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["centers"] });
    },
  });
}

export function useUpdateCenter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateCenter>[1] }) => updateCenter(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["centers"] });
    },
  });
}
