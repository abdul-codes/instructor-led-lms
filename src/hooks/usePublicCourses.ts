import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getPublicCourses,
  submitEnrollmentRequest,
  type EnrollmentRequestInput,
  type PublicCourse,
} from "@/api/public";

export function usePublicCourses() {
  return useQuery<PublicCourse[]>({
    queryKey: ["public-courses"],
    queryFn: getPublicCourses,
  });
}

export function useSubmitEnrollmentRequest() {
  return useMutation({
    mutationFn: (input: EnrollmentRequestInput) => submitEnrollmentRequest(input),
  });
}
