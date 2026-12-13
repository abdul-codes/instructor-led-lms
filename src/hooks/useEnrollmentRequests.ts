import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveEnrollmentRequest,
  getEnrollmentRequests,
  rejectEnrollmentRequest,
  type EnrollmentRequest,
} from "@/api/enrollment-requests";

export function useEnrollmentRequests() {
  return useQuery<EnrollmentRequest[]>({
    queryKey: ["enrollment-requests"],
    queryFn: getEnrollmentRequests,
  });
}

export function useApproveEnrollmentRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, classId }: { id: string; classId: string }) =>
      approveEnrollmentRequest(id, classId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
}

export function useRejectEnrollmentRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rejectEnrollmentRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollment-requests"] });
    },
  });
}
