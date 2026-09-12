import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSubmissionsByQuiz, getSubmission, createSubmission, getSubmissionsByStudent } from "@/api/submissions";

export function useQuizSubmissions(quizId: string | undefined) {
  return useQuery({
    queryKey: ["submissions", "quiz", quizId],
    queryFn: () => getSubmissionsByQuiz(quizId!),
    enabled: !!quizId,
  });
}

export function useMySubmission(quizId: string | undefined, studentId: string | undefined) {
  return useQuery({
    queryKey: ["submissions", quizId, studentId],
    queryFn: () => getSubmission(quizId!, studentId!),
    enabled: !!quizId && !!studentId,
  });
}

export function useStudentSubmissions(studentId: string | undefined) {
  return useQuery({
    queryKey: ["submissions", "student", studentId],
    queryFn: () => getSubmissionsByStudent(studentId!),
    enabled: !!studentId,
  });
}

export function useCreateSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSubmission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    },
  });
}
