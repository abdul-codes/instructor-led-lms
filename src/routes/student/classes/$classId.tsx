import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useCourses } from "@/hooks/useCourses";
import { useModules } from "@/hooks/useModules";
import { useLessons } from "@/hooks/useLessons";
import { useQuizzes } from "@/hooks/useQuizzes";
import { useMaterials } from "@/hooks/useCourseMaterials";
import { PageHeader } from "@/components/shared/PageHeader";
import { WeekSelector } from "@/components/shared/WeekSelector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { Lock, CheckCircle, Circle, ChevronDown, ChevronRight, BookOpen, FileText, ArrowLeft, Download, Timer, RotateCcw } from "lucide-react";
import {
  FileActions,
  LessonContentViewer,
  QuickDownloadButton,
  getFileExtension,
  getFileName,
  getPreviewKind,
  getPreviewLanguage,
} from "@/components/shared/FilePreview";
import { cn } from "@/lib/utils";
import { isSafeUrl } from "@/lib/url";
import type { Quiz, Question } from "@/api/quizzes";
import type { SubmissionWithResults } from "@/api/submissions";
import type { Lesson } from "@/api/lessons";
import type { Module } from "@/api/modules";
import { useMyClasses } from "@/hooks/useClasses";
import { useAuth } from "@/auth/useAuth";
import { useAttemptSummary, useSubmitQuiz } from "@/hooks/useSubmissions";
import { toast } from "sonner";

export const Route = createFileRoute("/student/classes/$classId")({
  component: StudentClassPage,
});

function getCurrentWeek(startDate: string): number {
  // Date-only strings are parsed as UTC midnight by `new Date`; pin them to
  // local midnight so the week does not shift in western timezones.
  const start = new Date(`${startDate.slice(0, 10)}T00:00:00`);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.floor(diffDays / 7) + 1);
}

function StudentClassPage() {
  const { classId } = useParams({ from: "/student/classes/$classId" });
  const { data: classes = [] } = useMyClasses();
  const { data: courses = [] } = useCourses();

  const classItem = classes.find((c) => c.id === classId);
  const course = classItem ? courses.find((c) => c.id === classItem.courseId) : null;

  const currentWeek = classItem ? getCurrentWeek(classItem.startDate) : 1;
  const totalWeeks = course?.durationWeeks ?? 1;

  const { data: courseModules = [], isLoading: modulesDataLoading } = useModules(course?.id);
  const { data: materials = [] } = useMaterials(classId);
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  const weekMaterials = materials.filter((m) => m.weekNumber === selectedWeek);

  return (
    <div className="space-y-6">
      <PageHeader
        title={classItem?.className ?? "Class"}
        description={course ? `${course.title} • ${course.durationWeeks} weeks` : ""}
        breadcrumbs={[
          { label: "My Classes", href: "/student" },
          { label: classItem?.className ?? "Class" },
        ]}
        action={
          <Button variant="outline" render={<Link to="/student" />}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
        }
      />

      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground">Select Week</h3>
        {classItem && (
          <WeekSelector totalWeeks={totalWeeks} currentWeek={currentWeek} selectedWeek={selectedWeek} onSelect={setSelectedWeek} />
        )}
      </div>

      <Tabs defaultValue="materials">
        <TabsList variant="line">
          <TabsTrigger value="materials">Materials</TabsTrigger>
          <TabsTrigger value="content">Course Content</TabsTrigger>
        </TabsList>

        <TabsContent value="materials">
          <div className="space-y-4">
            {weekMaterials.length > 0 ? (
              <div className="space-y-2">
                {weekMaterials.map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-md bg-muted">
                        <FileText className="size-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{mat.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">{mat.materialType}</p>
                      </div>
                    </div>
                    {isSafeUrl(mat.fileUrl) ? (
                      <a href={mat.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm">
                          <Download className="size-3 mr-1" /> Download
                        </Button>
                      </a>
                    ) : (
                      <Button variant="ghost" size="sm" disabled>
                        <Download className="size-3 mr-1" /> Unavailable
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="size-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No materials available for week {selectedWeek}.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="content">
          {modulesDataLoading ? (
            <div className="flex justify-center py-12"><Spinner className="size-6" /></div>
          ) : courseModules.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="size-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">No content available yet.</p>
              </CardContent>
            </Card>
          ) : (
            <ModuleList
              modules={courseModules}
              currentWeek={currentWeek}
              onLessonClick={setSelectedLesson}
              onQuizClick={setSelectedQuiz}
            />
          )}
        </TabsContent>
      </Tabs>

      <LessonViewer
        lesson={selectedLesson}
        open={!!selectedLesson}
        onOpenChange={(v) => { if (!v) setSelectedLesson(null); }}
      />

      <QuizTaker
        quiz={selectedQuiz}
        open={!!selectedQuiz}
        onOpenChange={(v) => { if (!v) setSelectedQuiz(null); }}
      />
    </div>
  );
}

function ModuleList({ modules, currentWeek, onLessonClick, onQuizClick }: { modules: Module[]; currentWeek: number; onLessonClick: (lesson: Lesson) => void; onQuizClick: (quiz: Quiz) => void }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const progress = currentWeek > 0 ? Math.min(100, (currentWeek / (modules.length || 1)) * 100) : 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Course Progress</span>
              <span className="text-muted-foreground">Week {currentWeek}</span>
            </div>
            <Progress value={progress} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {modules.map((mod) => (
          <ModuleCard key={mod.id} module={mod} currentWeek={currentWeek} isExpanded={expanded.has(mod.id)} onToggle={() => toggle(mod.id)} onLessonClick={onLessonClick} onQuizClick={onQuizClick} />
        ))}
      </div>
    </div>
  );
}

function ModuleCard({ module, currentWeek, isExpanded, onToggle, onLessonClick, onQuizClick }: { module: Module; currentWeek: number; isExpanded: boolean; onToggle: () => void; onLessonClick: (lesson: Lesson) => void; onQuizClick: (quiz: Quiz) => void }) {
  const { data: lessons = [] } = useLessons(module.id);
  const { data: quizzes = [] } = useQuizzes(module.id);

  // A module belongs to the week of its first lesson. Modules that only hold a
  // quiz (no lessons) fall back to their position in the course, so a quiz is
  // not locked forever just because the module has no lessons.
  const moduleWeek =
    lessons.length > 0
      ? Math.min(...lessons.map((lesson) => lesson.weekNumber))
      : (module.sequenceOrder ?? 0) + 1;

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <Card>
        <CollapsibleTrigger className="w-full">
          <CardHeader className="py-3 cursor-pointer hover:bg-muted/50 transition-colors rounded-t-lg">
            <div className="flex items-center gap-2">
              {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              <CardTitle className="text-base text-left">{module.title}</CardTitle>
              <div className="ml-auto flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">{lessons.length} lessons</Badge>
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-2 pt-0 pb-4">
            {lessons.map((lesson) => {
              const isUnlocked = lesson.weekNumber <= currentWeek;
              return (
                <button
                  key={lesson.id}
                  onClick={() => isUnlocked && onLessonClick(lesson)}
                  disabled={!isUnlocked}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg w-full text-left transition-colors",
                    isUnlocked ? "hover:bg-muted cursor-pointer" : "opacity-50 cursor-not-allowed"
                  )}
                >
                  {isUnlocked ? <CheckCircle className="size-4 text-emerald-500 shrink-0" /> : <Lock className="size-4 text-muted-foreground shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{lesson.title}</p>
                    <p className="text-xs text-muted-foreground">Week {lesson.weekNumber}</p>
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0 capitalize">{lesson.contentType}</Badge>
                  {isUnlocked && lesson.contentUrl && lesson.contentType !== "link" && (
                    <QuickDownloadButton url={lesson.contentUrl} />
                  )}
                </button>
              );
            })}
            {quizzes.map((quiz: Quiz) => {
              const isUnlocked = moduleWeek <= currentWeek;
              return (
                <button
                  key={quiz.id}
                  onClick={() => isUnlocked && onQuizClick(quiz)}
                  disabled={!isUnlocked}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg w-full text-left bg-primary/5 border border-primary/10 transition-colors",
                    isUnlocked ? "hover:bg-primary/10 cursor-pointer" : "opacity-50 cursor-not-allowed"
                  )}
                >
                  <Circle className="size-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{quiz.title}</p>
                    <p className="text-xs text-muted-foreground">{quiz.questions.length} questions • {quiz.passingScore}% to pass{quiz.timeLimit != null && ` • ${quiz.timeLimit} min`}</p>
                  </div>
                  <Badge variant="default" className="text-xs shrink-0">Quiz</Badge>
                </button>
              );
            })}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

function LessonViewer({ lesson, open, onOpenChange }: { lesson: Lesson | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  if (!lesson) return null;

  const kind = getPreviewKind(lesson.contentType, lesson.contentUrl, !!lesson.contentBody);
  const ext = lesson.contentUrl ? getFileExtension(lesson.contentUrl) : "";
  const language = lesson.contentUrl ? getPreviewLanguage(lesson.contentUrl) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lesson.title}</DialogTitle>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">Week {lesson.weekNumber}</Badge>
            <Badge variant="secondary" className="text-xs capitalize">{lesson.contentType}</Badge>
            {(kind === "code" || kind === "plain" || kind === "download") && ext && (
              <Badge variant="outline" className="text-xs uppercase">{ext}</Badge>
            )}
            {kind === "code" && language && (
              <Badge variant="outline" className="text-xs lowercase">{language}</Badge>
            )}
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <LessonContentViewer lesson={lesson} />
          {lesson.contentUrl && kind !== "link" && kind !== "empty" && (
            <div className="sticky bottom-0 border-t bg-popover pt-4 pb-1">
              <FileActions
                url={lesson.contentUrl}
                fileName={getFileName(lesson.contentUrl)}
                primary={kind === "download"}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function QuizTaker({ quiz, open, onOpenChange }: { quiz: Quiz | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { profile } = useAuth();
  const { data: summary, isLoading: summaryLoading } = useAttemptSummary(quiz?.id, profile?.id);
  const submitQuiz = useSubmitQuiz();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answersRef = useRef(answers);
  const [result, setResult] = useState<SubmissionWithResults | null>(null);
  const [started, setStarted] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const quizId = quiz?.id;
  const quizTimeLimit = quiz?.timeLimit;

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Fresh state each time the dialog opens or a different quiz is picked.
  useEffect(() => {
    if (!open) return;
    // Reset local attempt state when the dialog opens or the quiz changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers({});
    setResult(null);
    setStarted(false);
    setTimeUp(false);
  }, [open, quizId]);

  // Start the clock only while an attempt is in progress.
  useEffect(() => {
    if (!open || !started || result) return;
    // Initialise the countdown when an attempt starts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSecondsLeft(quizTimeLimit != null ? quizTimeLimit * 60 : null);
  }, [open, started, result, quizId, quizTimeLimit]);

  async function handleSubmit() {
    if (!quiz || !profile || submitQuiz.isPending || result) return;
    try {
      const submission = await submitQuiz.mutateAsync({
        quizId: quiz.id,
        studentId: profile.id,
        answers: answersRef.current,
      });
      setResult(submission);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit quiz");
    }
  }

  useEffect(() => {
    if (!open || !started || result || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      if (timeUp) return;
      // Countdown reached zero: flag it before submitting.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTimeUp(true);
      void handleSubmit();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : s)), 1000);
    return () => clearTimeout(t);
    // handleSubmit reads the latest answers via answersRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, started, result, secondsLeft, timeUp]);

  function handleClose() {
    setAnswers({});
    setResult(null);
    setStarted(false);
    setTimeUp(false);
    setSecondsLeft(null);
    onOpenChange(false);
  }

  function startAttempt() {
    setAnswers({});
    setResult(null);
    setStarted(true);
    setTimeUp(false);
  }

  if (!quiz) return null;

  const attemptCount = summary?.attemptCount ?? 0;
  const best = summary?.best ?? null;
  const showIntro = !started && !result && attemptCount > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{quiz.title}</DialogTitle>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">{quiz.questions.length} questions • {quiz.passingScore}% to pass</p>
            {quiz.timeLimit != null && started && !result && secondsLeft !== null && (
              <Badge variant={secondsLeft < 60 ? "destructive" : "secondary"} className="text-xs tabular-nums">
                <Timer className="size-3" /> {formatCountdown(secondsLeft)} left
              </Badge>
            )}
            {quiz.dueDate && (
              <Badge variant="outline" className="text-xs">Due {quiz.dueDate.slice(0, 10)}</Badge>
            )}
          </div>
        </DialogHeader>

        {summaryLoading && !started && !result ? (
          <div className="flex justify-center py-10"><Spinner className="size-6" /></div>
        ) : result ? (
          <QuizResult quiz={quiz} result={result} onRetake={startAttempt} onClose={handleClose} />
        ) : showIntro ? (
          <div className="space-y-4 mt-4">
            <Card>
              <CardContent className="space-y-1 py-6 text-center">
                <p className="text-sm text-muted-foreground">Best score</p>
                <p className={cn("text-3xl font-bold", best?.passed ? "text-emerald-600" : "text-foreground")}>
                  {best?.score ?? 0}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {attemptCount} attempt{attemptCount === 1 ? "" : "s"}
                  {best?.submittedAt ? ` • last on ${new Date(best.submittedAt).toLocaleDateString()}` : ""}
                </p>
                <Badge variant={best?.passed ? "default" : "outline"} className="mt-2">
                  {best?.passed ? "Passed" : `Passing: ${quiz.passingScore}%`}
                </Badge>
              </CardContent>
            </Card>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={startAttempt}>
                <RotateCcw className="size-4" />
                Retake quiz
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleClose}>Close</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 mt-4">
            {attemptCount > 0 && (
              <div className="rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                Best so far: <span className="font-medium text-foreground">{best?.score ?? 0}%</span> · attempt {attemptCount + 1}
              </div>
            )}
            {quiz.questions.map((q, i) => (
              <QuestionInput key={q.id} question={q} index={i} value={answers[q.id] ?? ""} onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))} />
            ))}
            <Button
              onClick={() => void handleSubmit()}
              className="w-full"
              disabled={submitQuiz.isPending || Object.keys(answers).length < quiz.questions.length}
            >
              {submitQuiz.isPending ? "Submitting…" : "Submit Quiz"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function QuizResult({ quiz, result, onRetake, onClose }: { quiz: Quiz; result: SubmissionWithResults; onRetake: () => void; onClose: () => void }) {
  const passed = result.passed ?? (result.score ?? 0) >= quiz.passingScore;

  return (
    <div className="space-y-4 mt-4">
      <Card className={cn(passed ? "border-emerald-500 bg-emerald-500/5" : "border-destructive bg-destructive/5")}>
        <CardContent className="py-6 text-center">
          <p className="text-3xl font-bold">{result.score ?? 0}%</p>
          <p className={cn("text-sm mt-1", passed ? "text-emerald-600" : "text-destructive")}>
            {passed ? "You passed!" : "Not quite — try again"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Attempt {result.attemptNumber} · Passing: {quiz.passingScore}%
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {quiz.questions.map((q, i) => {
          const correct = result.results.find((r) => r.questionId === q.id)?.correct ?? false;
          return (
            <div key={q.id} className={cn("border rounded-lg p-3", correct ? "border-emerald-500/50" : "border-destructive/50")}>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs">{i + 1}</Badge>
                <Badge variant="secondary" className="text-xs">{q.type}</Badge>
                {correct ? (
                  <CheckCircle className="size-3 text-emerald-500" />
                ) : (
                  <span className="text-xs text-destructive">Incorrect</span>
                )}
              </div>
              <p className="text-sm">{q.question}</p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        <Button className="flex-1" onClick={onRetake}>
          <RotateCcw className="size-4" />
          Retake
        </Button>
        <Button variant="outline" className="flex-1" onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}

function QuestionInput({ question, index, value, onChange }: { question: Question; index: number; value: string; onChange: (v: string) => void }) {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs">{index + 1}</Badge>
        <Badge variant="secondary" className="text-xs">{question.type}</Badge>
        <Badge variant="outline" className="text-xs">{question.points} pt{question.points !== 1 && "s"}</Badge>
      </div>
      <p className="text-sm font-medium">{question.question}</p>

      {question.type === "multiple_choice" && question.options && (
        <RadioGroup value={value} onValueChange={onChange}>
          {question.options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <RadioGroupItem value={opt} id={`${question.id}-${i}`} />
              <Label htmlFor={`${question.id}-${i}`} className="text-sm cursor-pointer">{opt}</Label>
            </div>
          ))}
        </RadioGroup>
      )}

      {question.type === "true_false" && (
        <RadioGroup value={value} onValueChange={onChange}>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="true" id={`${question.id}-true`} />
            <Label htmlFor={`${question.id}-true`} className="text-sm cursor-pointer">True</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="false" id={`${question.id}-false`} />
            <Label htmlFor={`${question.id}-false`} className="text-sm cursor-pointer">False</Label>
          </div>
        </RadioGroup>
      )}

      {(question.type === "short_answer" || question.type === "fill_in_blank") && (
        <Input
          placeholder="Type your answer..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
