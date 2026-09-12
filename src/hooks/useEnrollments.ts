import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEnrollmentsForStudent, getEnrollmentsForClass, createEnrollment, updateEnrollment, getEnrollments } from "@/api/enrollments";

export function useStudentEnrollments(studentId: string | undefined) {
  return useQuery({
    queryKey: ["enrollments", "student", studentId],
    queryFn: () => getEnrollmentsForStudent(studentId!),
    enabled: !!studentId,
  });
}

export function useClassEnrollments(classId: string | undefined) {
  return useQuery({
    queryKey: ["enrollments", "class", classId],
    queryFn: () => getEnrollmentsForClass(classId!),
    enabled: !!classId,
  });
}

export function useCreateEnrollment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEnrollment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
}

export function useUpdateEnrollment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<{ class_id: string; student_id: string; status: "active" | "dropped" | "completed" }> }) =>
      updateEnrollment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
}

export function useEnrollments() {
  return useQuery({
    queryKey: ["enrollments"],
    queryFn: getEnrollments,
  });
}
