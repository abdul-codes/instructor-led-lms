import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSubmissionsByQuiz,
  getAttemptSummary,
  createSubmission,
  getSubmissionsByStudent,
} from "@/api/submissions";

// Staff: all attempts for a quiz.
export function useQuizSubmissions(quizId: string | undefined) {
  return useQuery({
    queryKey: ["submissions", "quiz", quizId],
    queryFn: () => getSubmissionsByQuiz(quizId!),
    enabled: !!quizId,
  });
}

// Best attempt + attempt count for the signed-in student.
export function useAttemptSummary(
  quizId: string | undefined,
  studentId: string | undefined,
) {
  return useQuery({
    queryKey: ["submissions", "quiz", quizId, "student", studentId],
    queryFn: () => getAttemptSummary(quizId!, studentId!),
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

export function useSubmitQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSubmission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    },
  });
}
