import { useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useModules, useCreateModule, useUpdateModule, useDeleteModule, useReorderModules } from "@/hooks/useModules";
import { useCourse } from "@/hooks/useCourses";
import { useAuth } from "@/auth/useAuth";
import { useLessons, useCreateLesson, useUpdateLesson, useDeleteLesson } from "@/hooks/useLessons";
import { useQuizzes, useCreateQuiz, useUpdateQuiz, useDeleteQuiz } from "@/hooks/useQuizzes";
import { useGenerateQuiz } from "@/hooks/useAi";
import { FileUpload } from "@/components/shared/FileUpload";
import { PageHeader } from "@/components/shared/PageHeader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus, ChevronDown, ChevronRight, GripVerticalIcon, Sparkles } from "lucide-react";
import type { Course } from "@/api/courses";
import type { Module } from "@/api/modules";
import type { Lesson } from "@/api/lessons";
import type { Quiz, Question, QuestionType } from "@/api/quizzes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// --- Sortable Module Item ---
function SortableModuleItem({
  module,
  course,
  onEdit,
  onDelete,
}: {
  module: Module;
  course: Course;
  onEdit: (m: Module) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: module.id });
  const { data: lessons = [] } = useLessons(module.id);
  const { data: quizzes = [] } = useQuizzes(module.id);
  const [expanded, setExpanded] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="border rounded-lg">
      <div className="flex items-center gap-2 p-3">
        <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
          <GripVerticalIcon className="size-4" />
        </button>
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 flex-1 text-left">
          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          <span className="font-medium">{module.title}</span>
          <Badge variant="secondary" className="text-xs">{lessons.length} lessons</Badge>
          {quizzes.length > 0 && <Badge variant="outline" className="text-xs">{quizzes.length} quizzes</Badge>}
        </button>
        <Button variant="ghost" size="icon-sm" onClick={() => onEdit(module)}>
          <Pencil className="size-3" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => onDelete(module.id)}>
          <Trash2 className="size-3" />
        </Button>
      </div>
      {expanded && (
        <ModuleLessons moduleId={module.id} course={course} />
      )}
    </div>
  );
}

// --- Module Lessons List ---
function ModuleLessons({ moduleId, course }: { moduleId: string; course: Course }) {
  const { data: lessons = [] } = useLessons(moduleId);
  const { data: quizzes = [] } = useQuizzes(moduleId);
  const deleteLesson = useDeleteLesson();
  const deleteQuiz = useDeleteQuiz();
  const [lessonOpen, setLessonOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [deleteQuizId, setDeleteQuizId] = useState<string | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  return (
    <div className="px-10 pb-3 space-y-2">
      {lessons.map((lesson) => (
        <div key={lesson.id} className="flex items-center justify-between py-1 px-2 rounded hover:bg-muted">
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline" className="text-xs">{lesson.week_number}</Badge>
            <span>{lesson.title}</span>
            <Badge variant="secondary" className="text-xs">{lesson.content_type}</Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => { setEditingLesson(lesson); setLessonOpen(true); }}>
              <Pencil className="size-3" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => deleteLesson.mutate(lesson.id)}>
              <Trash2 className="size-3" />
            </Button>
          </div>
        </div>
      ))}
      {quizzes.map((quiz) => (
        <div key={quiz.id} className="flex items-center justify-between py-1 px-2 rounded bg-muted/50">
          <button onClick={() => setSelectedQuiz(quiz)} className="flex items-center gap-2 text-sm hover:underline">
            <Badge variant="default" className="text-xs">Quiz</Badge>
            <span>{quiz.title}</span>
            <Badge variant="secondary" className="text-xs">{quiz.questions.length} questions</Badge>
            {quiz.time_limit != null && (
              <Badge variant="outline" className="text-xs">{quiz.time_limit} min</Badge>
            )}
          </button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" title="Quiz settings" onClick={() => { setEditingQuiz(quiz); setQuizOpen(true); }}>
              <Pencil className="size-3" />
            </Button>
            <Button variant="ghost" size="icon-sm" title="Delete quiz" onClick={() => setDeleteQuizId(quiz.id)}>
              <Trash2 className="size-3" />
            </Button>
          </div>
        </div>
      ))}
      <div className="flex gap-2 pt-1">
        <Button variant="outline" size="sm" onClick={() => { setEditingLesson(null); setLessonOpen(true); }}>
          <Plus className="size-3" /> Add Lesson
        </Button>
        <Button variant="outline" size="sm" onClick={() => setQuizOpen(true)}>
          <Plus className="size-3" /> Add Quiz
        </Button>
      </div>
      <LessonDialog
        key={editingLesson?.id ?? "new"}
        open={lessonOpen}
        onOpenChange={(v) => { setLessonOpen(v); if (!v) setEditingLesson(null); }}
        moduleId={moduleId}
        course={course}
        lesson={editingLesson}
      />
      <QuizDialog
        key={editingQuiz?.id ?? "new"}
        open={quizOpen}
        onOpenChange={(v) => { setQuizOpen(v); if (!v) setEditingQuiz(null); }}
        moduleId={moduleId}
        quiz={editingQuiz}
        onCreated={(q) => setSelectedQuiz(q)}
      />
      <QuizQuestionsDialog key={selectedQuiz?.id ?? "none"} open={!!selectedQuiz} onOpenChange={(v) => { if (!v) setSelectedQuiz(null); }} quiz={selectedQuiz} />
      <ConfirmDialog
        open={!!deleteQuizId}
        onOpenChange={(v) => { if (!v) setDeleteQuizId(null); }}
        title="Delete Quiz"
        description="Are you sure you want to delete this quiz and all its questions? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (deleteQuizId) {
            deleteQuiz.mutate(deleteQuizId, {
              onSuccess: () => toast.success("Quiz deleted"),
              onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to delete quiz"),
            });
            setDeleteQuizId(null);
          }
        }}
      />
    </div>
  );
}

// --- Lesson Dialog ---
function LessonDialog({ open, onOpenChange, moduleId, course, lesson }: { open: boolean; onOpenChange: (v: boolean) => void; moduleId: string; course: Course; lesson?: Lesson | null }) {
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const isEditing = !!lesson;
  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    content_type: z.string().min(1, "Type is required"),
    content_url: z.string().optional(),
    content_body: z.string().optional(),
    week_number: z.number().min(1).max(course.duration_weeks),
  });
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { title: lesson?.title ?? "", content_type: lesson?.content_type ?? "text", content_url: lesson?.content_url ?? "", content_body: lesson?.content_body ?? "", week_number: lesson?.week_number ?? 1 } });
  const contentType = watch("content_type");

  async function onSubmit(values: z.infer<typeof schema>) {
    if (isEditing) {
      await updateLesson.mutateAsync({ id: lesson.id, data: {
        title: values.title,
        content_type: values.content_type as Lesson["content_type"],
        content_url: values.content_url || null,
        content_body: values.content_body || null,
        week_number: values.week_number,
      }});
    } else {
      await createLesson.mutateAsync({
        module_id: moduleId,
        title: values.title,
        content_type: values.content_type as Lesson["content_type"],
        content_url: values.content_url || null,
        content_body: values.content_body || null,
        week_number: values.week_number,
        sequence_order: 0,
      });
    }
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{isEditing ? "Edit Lesson" : "Add Lesson"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Field><FieldLabel>Title</FieldLabel><Input {...register("title")} /><FieldError errors={errors.title ? [errors.title] : []} /></Field>
            <Field>
              <FieldLabel>Content Type</FieldLabel>
              <Select value={contentType} onValueChange={(v) => v && setValue("content_type", v)}>
                <SelectTrigger><span>{contentType}</span></SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="video">Video URL</SelectItem>
                  <SelectItem value="doc">Document</SelectItem>
                  <SelectItem value="slide">Slides</SelectItem>
                  <SelectItem value="code">Code file</SelectItem>
                  <SelectItem value="link">External Link</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {contentType === "text" ? (
              <Field><FieldLabel>Content</FieldLabel><Textarea {...register("content_body")} rows={4} /></Field>
            ) : (
              <Field>
                <FieldLabel>File or URL</FieldLabel>
                <FileUpload
                  bucket="course-materials"
                  folder={moduleId}
                  accept={contentType === "video" ? "video/*" : contentType === "doc" ? ".pdf,.doc,.docx,.txt,.md,.csv,.zip" : contentType === "slide" ? ".ppt,.pptx,.pdf" : contentType === "code" ? ".js,.jsx,.ts,.tsx,.mjs,.cjs,.py,.java,.c,.h,.cpp,.hpp,.cs,.go,.rs,.php,.rb,.sql,.sh,.json,.xml,.html,.css,.yml,.yaml,.txt,.md" : undefined}
                  onUpload={(url) => setValue("content_url", url)}
                />
                <Input placeholder="https://..." {...register("content_url")} className="mt-2" />
              </Field>
            )}
            <Field><FieldLabel>Week Number (1-{course.duration_weeks})</FieldLabel><Input type="number" min={1} max={course.duration_weeks} {...register("week_number", { valueAsNumber: true })} /></Field>
            <Button type="submit" className="w-full">{isEditing ? "Update Lesson" : "Add Lesson"}</Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// --- Quiz Dialog (create + edit settings) ---
function QuizDialog({ open, onOpenChange, moduleId, quiz, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; moduleId: string; quiz?: Quiz | null; onCreated?: (quiz: Quiz) => void }) {
  const createQuiz = useCreateQuiz();
  const updateQuiz = useUpdateQuiz();
  const { session } = useAuth();
  const isEditing = !!quiz;
  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    passing_score: z.number().min(0).max(100),
    time_limit: z.preprocess(
      (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
      z.number().min(1, "Must be at least 1 minute").optional(),
    ),
    due_date: z.string().optional(),
  });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: quiz?.title ?? "",
      passing_score: quiz?.passing_score ?? 60,
      time_limit: quiz?.time_limit != null ? String(quiz.time_limit) : "",
      due_date: quiz?.due_date ? quiz.due_date.slice(0, 10) : "",
    },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    const settings = {
      title: values.title,
      passing_score: values.passing_score,
      time_limit: values.time_limit ?? null,
      due_date: values.due_date?.trim() ? values.due_date : null,
    };
    try {
      if (isEditing && quiz) {
        await updateQuiz.mutateAsync({ id: quiz.id, data: settings });
        toast.success("Quiz updated");
      } else {
        const created = await createQuiz.mutateAsync({
          module_id: moduleId,
          ...settings,
          questions: [],
          created_by: session?.user?.id ?? "",
        });
        toast.success("Quiz created — now add questions");
        onCreated?.(created);
      }
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save quiz");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{isEditing ? "Quiz Settings" : "Add Quiz"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Field><FieldLabel>Title</FieldLabel><Input {...register("title")} placeholder="e.g. Week 2 Check-in" /><FieldError errors={errors.title ? [errors.title] : []} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field><FieldLabel>Passing Score (%)</FieldLabel><Input type="number" min={0} max={100} {...register("passing_score", { valueAsNumber: true })} /><FieldError errors={errors.passing_score ? [errors.passing_score] : []} /></Field>
              <Field><FieldLabel>Time Limit (min)</FieldLabel><Input type="number" min={1} placeholder="No limit" {...register("time_limit")} /><FieldError errors={errors.time_limit ? [errors.time_limit] : []} /></Field>
            </div>
            <Field><FieldLabel>Due Date</FieldLabel><Input type="date" {...register("due_date")} /><FieldError errors={errors.due_date ? [errors.due_date] : []} /></Field>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Add Quiz"}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// --- Quiz Questions Dialog ---
function QuizQuestionsDialog({ open, onOpenChange, quiz }: { open: boolean; onOpenChange: (v: boolean) => void; quiz: Quiz | null }) {
  const updateQuiz = useUpdateQuiz();
  const generateQuiz = useGenerateQuiz();
  const [questions, setQuestions] = useState<Question[]>(quiz?.questions ?? []);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionType, setQuestionType] = useState<QuestionType>("multiple_choice");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [points, setPoints] = useState(1);

  // AI generation state
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [aiQuestionCount, setAiQuestionCount] = useState(10);
  const [aiDifficulty, setAiDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [aiQuestionTypes, setAiQuestionTypes] = useState<string[]>(["multiple_choice", "true_false", "short_answer"]);

  function resetForm() {
    setEditingQuestionId(null);
    setQuestionType("multiple_choice");
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setCorrectAnswer("");
    setPoints(1);
  }

  async function persist(updated: Question[]): Promise<boolean> {
    if (!quiz) return false;
    setQuestions(updated);
    try {
      await updateQuiz.mutateAsync({ id: quiz.id, data: { questions: updated } });
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save questions");
      return false;
    }
  }

  function buildQuestion(): Question | null {
    if (!questionText.trim() || !correctAnswer.trim()) return null;
    return {
      id: editingQuestionId ?? crypto.randomUUID(),
      type: questionType,
      question: questionText.trim(),
      correct_answer: correctAnswer.trim(),
      points,
      ...(questionType === "multiple_choice" ? { options: options.filter((o) => o.trim()) } : {}),
    };
  }

  async function saveQuestion() {
    const q = buildQuestion();
    if (!q) return;
    const updated = editingQuestionId
      ? questions.map((x) => (x.id === editingQuestionId ? q : x))
      : [...questions, q];
    if (await persist(updated)) {
      toast.success(editingQuestionId ? "Question updated" : "Question added");
      resetForm();
    }
  }

  function startEdit(q: Question) {
    setEditingQuestionId(q.id);
    setQuestionType(q.type);
    setQuestionText(q.question);
    setOptions(q.type === "multiple_choice" && q.options ? [...q.options, "", "", "", ""].slice(0, 4) : ["", "", "", ""]);
    setCorrectAnswer(q.correct_answer);
    setPoints(q.points);
  }

  async function removeQuestion(questionId: string) {
    if (!quiz) return;
    if (await persist(questions.filter((q) => q.id !== questionId))) {
      if (editingQuestionId === questionId) resetForm();
      toast.success("Question removed");
    }
  }

  async function handleGenerateAI() {
    if (!quiz) return;
    try {
      const result = await generateQuiz.mutateAsync({
        title: quiz.title,
        moduleId: quiz.module_id,
        questionCount: aiQuestionCount,
        questionTypes: aiQuestionTypes,
        difficulty: aiDifficulty,
      });

      const newQuestions: Question[] = result.questions.map((q) => ({
        id: q.id,
        type: q.type,
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        points: q.points,
      }));

      if (await persist([...questions, ...newQuestions])) {
        toast.success(`Generated ${newQuestions.length} questions`);
        setAiDialogOpen(false);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI generation failed");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{quiz?.title} — Questions</DialogTitle></DialogHeader>

        {questions.length > 0 && (
          <div className="space-y-2 mb-4">
            {questions.map((q, i) => (
              <div key={q.id} className="border rounded-lg p-3 space-y-1">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{i + 1}</Badge>
                      <Badge variant="secondary" className="text-xs">{q.type}</Badge>
                      <Badge variant="outline" className="text-xs">{q.points} pt{q.points !== 1 && "s"}</Badge>
                    </div>
                    <p className="text-sm mt-1">{q.question}</p>
                    {q.options && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        Options: {q.options.join(" | ")}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">Answer: {q.correct_answer}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon-sm" title="Edit question" onClick={() => startEdit(q)}>
                      <Pencil className="size-3" />
                    </Button>
                    <Button variant="ghost" size="icon-sm" title="Remove question" onClick={() => removeQuestion(q.id)}>
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {questions.length === 0 && (
          <p className="text-sm text-muted-foreground">No questions yet. Add your first question below, or generate with AI.</p>
        )}

        <div className="flex gap-2 mb-4">
          <Button variant="outline" size="sm" onClick={() => setAiDialogOpen(true)} disabled={generateQuiz.isPending}>
            <Sparkles className="size-3 mr-1" />
            {generateQuiz.isPending ? "Generating..." : "Generate with AI"}
          </Button>
        </div>

        {/* AI Generation Options Dialog */}
        <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Generate Quiz with AI</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Field>
                <FieldLabel>Number of Questions</FieldLabel>
                <Input type="number" min={1} max={20} value={aiQuestionCount} onChange={(e) => setAiQuestionCount(Number(e.target.value))} />
              </Field>
              <Field>
                <FieldLabel>Difficulty</FieldLabel>
                <Select value={aiDifficulty} onValueChange={(v) => v && setAiDifficulty(v as "beginner" | "intermediate" | "advanced")}>
                  <SelectTrigger><span>{aiDifficulty}</span></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Question Types</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {(["multiple_choice", "true_false", "short_answer", "fill_in_blank"] as const).map((type) => (
                    <label key={type} className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        checked={aiQuestionTypes.includes(type)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAiQuestionTypes([...aiQuestionTypes, type]);
                          } else {
                            setAiQuestionTypes(aiQuestionTypes.filter((t) => t !== type));
                          }
                        }}
                        disabled={aiQuestionTypes.length === 1 && aiQuestionTypes.includes(type)}
                      />
                      {type.replace(/_/g, " ")}
                    </label>
                  ))}
                </div>
              </Field>
              <Button onClick={handleGenerateAI} disabled={generateQuiz.isPending || aiQuestionTypes.length === 0} className="w-full">
                {generateQuiz.isPending ? "Generating..." : "Generate Questions"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <div className="border-t pt-4 space-y-3">
          <p className="text-sm font-medium">{editingQuestionId ? "Edit Question" : "Add Question"}</p>
          <Field>
            <FieldLabel>Type</FieldLabel>
            <Select value={questionType} onValueChange={(v) => v && setQuestionType(v as QuestionType)}>
              <SelectTrigger><span>{questionType}</span></SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                <SelectItem value="short_answer">Short Answer</SelectItem>
                <SelectItem value="true_false">True / False</SelectItem>
                <SelectItem value="fill_in_blank">Fill in Blank</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Question</FieldLabel>
            <Textarea value={questionText} onChange={(e) => setQuestionText(e.target.value)} rows={2} placeholder="Enter the question..." />
          </Field>
          {questionType === "multiple_choice" && (
            <div className="space-y-2">
              <FieldLabel>Options</FieldLabel>
              {options.map((opt, i) => (
                <Input key={i} placeholder={`Option ${i + 1}`} value={opt} onChange={(e) => { const next = [...options]; next[i] = e.target.value; setOptions(next); }} />
              ))}
            </div>
          )}
          {questionType === "true_false" ? (
            <Field>
              <FieldLabel>Correct Answer</FieldLabel>
              <Select value={correctAnswer} onValueChange={(v) => v !== null && setCorrectAnswer(v)}>
                <SelectTrigger><span>{correctAnswer || "Select..."}</span></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">True</SelectItem>
                  <SelectItem value="false">False</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          ) : (
            <Field>
              <FieldLabel>Correct Answer</FieldLabel>
              <Input value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="Enter the correct answer..." />
            </Field>
          )}
          <Field>
            <FieldLabel>Points</FieldLabel>
            <Input type="number" min={1} value={points} onChange={(e) => setPoints(Number(e.target.value))} />
          </Field>
          <Button onClick={saveQuestion} disabled={!questionText.trim() || !correctAnswer.trim()} className="w-full">
            {editingQuestionId ? "Save Changes" : (<><Plus className="size-3" /> Add Question</>)}
          </Button>
          {editingQuestionId ? (
            <Button variant="outline" className="w-full" onClick={resetForm}>
              Cancel
            </Button>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- Main Page ---
export const Route = createFileRoute("/admin/courses/$courseId")({
  component: CourseDetailPage,
});

function CourseDetailPage() {
  const { courseId } = useParams({ from: "/admin/courses/$courseId" });
  const { data: course } = useCourse(courseId);
  const { data: modules = [], isLoading } = useModules(courseId);
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteModule = useDeleteModule();
  const reorderModules = useReorderModules();
  const [moduleOpen, setModuleOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deleteModuleId, setDeleteModuleId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = modules.findIndex((m) => m.id === active.id);
    const newIndex = modules.findIndex((m) => m.id === over.id);
    const reordered = arrayMove(modules, oldIndex, newIndex);

    const updates = reordered.map((m, i) => ({ id: m.id, sequence_order: i }));
    reorderModules.mutate(updates);
  }

  const moduleSchema = z.object({ title: z.string().min(1, "Title is required"), description: z.string().optional() });
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(moduleSchema) });

  async function onSubmitModule(values: z.infer<typeof moduleSchema>) {
    if (editingModule) {
      await updateModule.mutateAsync({ id: editingModule.id, data: values });
    } else {
      await createModule.mutateAsync({ course_id: courseId, title: values.title, description: values.description || null, sequence_order: modules.length });
    }
    reset();
    setModuleOpen(false);
    setEditingModule(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={course ? `${course.title} — Modules` : "Course Modules"}
        description={course ? `${course.level} · ${course.duration_weeks} weeks` : "Build and organize course content"}
        action={
          <div className="flex gap-2">
<Button variant="outline" render={<Link to="/admin/courses" />}>
  ← Back
</Button>
            <Button onClick={() => { setEditingModule(null); reset(); setModuleOpen(true); }}>
              <Plus className="size-4" /> Add Module
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="size-6" /></div>
      ) : modules.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">No modules yet. Add your first module to start building course content.</p>
        </CardContent></Card>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={modules.map((m) => m.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {modules.map((mod) => (
                <SortableModuleItem
                  key={mod.id}
                  module={mod}
                  course={course!}
                  onEdit={(m) => { setEditingModule(m); reset({ title: m.title, description: m.description ?? "" }); setModuleOpen(true); }}
                  onDelete={(id) => setDeleteModuleId(id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Dialog open={moduleOpen} onOpenChange={(v) => { setModuleOpen(v); if (!v) { setEditingModule(null); reset(); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingModule ? "Edit Module" : "Add Module"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmitModule)} className="space-y-4">
            <FieldGroup>
              <Field><FieldLabel>Title</FieldLabel><Input {...register("title")} /><FieldError errors={errors.title ? [errors.title] : []} /></Field>
              <Field><FieldLabel>Description</FieldLabel><Textarea {...register("description")} rows={2} /></Field>
              <Button type="submit" className="w-full">{editingModule ? "Update Module" : "Add Module"}</Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteModuleId}
        onOpenChange={(open) => { if (!open) setDeleteModuleId(null); }}
        title="Delete Module"
        description="Are you sure you want to delete this module and all its lessons? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => { if (deleteModuleId) { deleteModule.mutate(deleteModuleId); setDeleteModuleId(null); } }}
      />
    </div>
  );
}
