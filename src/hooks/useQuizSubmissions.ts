import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSubmissionsByQuiz, getSubmissionsByStudent, createSubmission } from "@/api/quiz-submissions";

export function useQuizSubmissions(quizId: string | undefined) {
  return useQuery({
    queryKey: ["quiz-submissions", quizId],
    queryFn: () => getSubmissionsByQuiz(quizId!),
    enabled: !!quizId,
  });
}

export function useStudentSubmissions(studentId: string | undefined) {
  return useQuery({
    queryKey: ["quiz-submissions", "student", studentId],
    queryFn: () => getSubmissionsByStudent(studentId!),
    enabled: !!studentId,
  });
}

export function useSubmitQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSubmission,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["quiz-submissions", variables.quiz_id] });
      queryClient.invalidateQueries({ queryKey: ["quiz-submissions", "student", variables.student_id] });
    },
  });
}
