import { useState } from "react";
import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useMyClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { useModules } from "@/hooks/useModules";
import { useLessons } from "@/hooks/useLessons";
import { useQuizzes } from "@/hooks/useQuizzes";
import { useMaterials, useCreateMaterial, useDeleteMaterial } from "@/hooks/useCourseMaterials";
import { useClassEnrollments } from "@/hooks/useEnrollments";
import { useProfiles } from "@/hooks/useProfiles";
import { useAuth } from "@/auth/useAuth";
import { PageHeader } from "@/components/shared/PageHeader";
import { WeekSelector } from "@/components/shared/WeekSelector";
import { FileUpload } from "@/components/shared/FileUpload";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  FileActions,
  LessonContentViewer,
  QuickDownloadButton,
  getFileExtension,
  getFileName,
  getPreviewKind,
  getPreviewLanguage,
} from "@/components/shared/FilePreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { isSafeUrl } from "@/lib/url";
import { Trash2, Upload, FileText, Video, Link as LinkIcon, Presentation, ChevronDown, ChevronRight, ArrowLeft, Users } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Quiz } from "@/api/quizzes";
import type { Lesson } from "@/api/lessons";
import type { Module } from "@/api/modules";
import type { CourseMaterial } from "@/api/course-materials";
import { toast } from "sonner";

export const Route = createFileRoute("/instructor/classes/$classId")({
  component: InstructorClassPage,
});

const materialTypeIcons: Record<string, React.ReactNode> = {
  pdf: <FileText className="size-4" />,
  video: <Video className="size-4" />,
  slide: <Presentation className="size-4" />,
  document: <FileText className="size-4" />,
  link: <LinkIcon className="size-4" />,
};

function InstructorClassPage() {
  const { classId } = useParams({ from: "/instructor/classes/$classId" });
  const { session } = useAuth();
  const { data: classes = [] } = useMyClasses();
  const { data: courses = [] } = useCourses();
  const { data: materials = [], isLoading } = useMaterials(classId);
  const { data: classEnrollments = [] } = useClassEnrollments(classId);
  const { data: allProfiles = [] } = useProfiles();
  const createMaterial = useCreateMaterial();
  const deleteMaterial = useDeleteMaterial();

  const classItem = classes.find((c) => c.id === classId);
  const course = classItem ? courses.find((c) => c.id === classItem.courseId) : null;

  const [selectedWeek, setSelectedWeek] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteMaterialId, setDeleteMaterialId] = useState<string | null>(null);

  const weekMaterials = materials.filter((m) => m.weekNumber === selectedWeek);
  const totalWeeks = course?.durationWeeks ?? 1;

  const schema = z.object({ title: z.string().min(1), materialType: z.string().min(1), fileUrl: z.string().min(1) });
  const { register, handleSubmit, setValue, control, reset } = useForm({ resolver: zodResolver(schema), defaultValues: { title: "", materialType: "pdf", fileUrl: "" } });
  const materialTypeValue = useWatch({ control, name: "materialType" });

  async function onSubmitUpload(values: z.infer<typeof schema>) {
    await createMaterial.mutateAsync({
      classId: classId,
      weekNumber: selectedWeek,
      title: values.title,
      fileUrl: values.fileUrl,
      materialType: values.materialType as CourseMaterial["materialType"],
      uploadedBy: session?.id ?? "",
    });
    reset();
    setUploadOpen(false);
    toast.success("Material uploaded successfully");
  }

  async function handleDeleteMaterial(id: string) {
    await deleteMaterial.mutateAsync(id);
    toast.success("Material deleted");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={classItem?.className ?? "Class"}
        description={course ? `Course: ${course.title}` : ""}
        breadcrumbs={[
          { label: "My Classes", href: "/instructor" },
          { label: classItem?.className ?? "Class" },
        ]}
        action={
          <Button variant="outline" render={<Link to="/instructor" />}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
        }
      />

      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground">Select Week</h3>
        <WeekSelector totalWeeks={totalWeeks} currentWeek={totalWeeks} selectedWeek={selectedWeek} onSelect={setSelectedWeek} />
      </div>

      <Tabs defaultValue="materials">
        <TabsList variant="line">
          <TabsTrigger value="materials">Materials ({weekMaterials.length})</TabsTrigger>
          <TabsTrigger value="content">Course Content</TabsTrigger>
          <TabsTrigger value="students">Students ({classEnrollments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="materials">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Week {selectedWeek} Materials</h3>
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="size-3" /> Upload Material
              </Button>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-12"><Spinner className="size-6" /></div>
            ) : weekMaterials.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="size-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No materials uploaded for week {selectedWeek}.</p>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => setUploadOpen(true)}>
                    <Upload className="size-3" /> Upload Material
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {weekMaterials.map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-md bg-muted">
                        {materialTypeIcons[mat.materialType] ?? <FileText className="size-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{mat.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">{mat.materialType}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {mat.materialType !== "link" && (
                        <QuickDownloadButton url={mat.fileUrl} />
                      )}
                      {isSafeUrl(mat.fileUrl) && (
                        <a href={mat.fileUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm">View</Button>
                        </a>
                      )}
                      <Button variant="ghost" size="icon-sm" onClick={() => setDeleteMaterialId(mat.id)}>
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="content">
          {course && <InstructorCourseContent courseId={course.id} />}
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardContent className="pt-6">
              {classEnrollments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Users className="size-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No students enrolled yet.</p>
                </div>
              ) : (
                <ScrollArea className="max-h-96">
                  <div className="space-y-2">
                    {classEnrollments.map((enrollment) => {
                      const student = allProfiles.find((p) => p.id === enrollment.studentId);
                      return (
                        <div key={enrollment.id} className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="text-xs">
                                {student?.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{student?.fullName ?? "Unknown"}</p>
                              <p className="text-xs text-muted-foreground">{student?.email ?? ""}</p>
                            </div>
                          </div>
                          <StatusBadge status={enrollment.status} />
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload Material</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmitUpload)} className="space-y-4">
            <FieldGroup>
              <Field><FieldLabel>Title</FieldLabel><Input {...register("title")} /></Field>
              <Field>
                <FieldLabel>Type</FieldLabel>
                <Select value={materialTypeValue} onValueChange={(v) => v && setValue("materialType", v)}>
                  <SelectTrigger><span>{materialTypeValue}</span></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="slide">Slides</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                    <SelectItem value="video">Video URL</SelectItem>
                    <SelectItem value="link">External Link</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {(materialTypeValue === "video" || materialTypeValue === "link") && (
                <Field>
                  <FieldLabel>URL</FieldLabel>
                  <Input placeholder="https://..." {...register("fileUrl")} />
                </Field>
              )}
              <Field>
                <FieldLabel>
                  {materialTypeValue === "video" || materialTypeValue === "link"
                    ? "Or upload a file"
                    : "File"}
                </FieldLabel>
                <FileUpload
                  onUpload={(url) => setValue("fileUrl", url)}
                  accept={
                    materialTypeValue === "pdf"
                      ? ".pdf"
                      : materialTypeValue === "slide"
                        ? ".ppt,.pptx,.pdf"
                        : materialTypeValue === "document"
                          ? ".doc,.docx,.txt,.md,.csv,.zip,.png,.jpg,.jpeg,.gif,.webp"
                          : materialTypeValue === "video"
                            ? "video/*,.mp4"
                            : undefined
                  }
                />
              </Field>
              <Button type="submit" className="w-full">Upload</Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteMaterialId}
        onOpenChange={(open) => { if (!open) setDeleteMaterialId(null); }}
        title="Delete Material"
        description="Are you sure you want to delete this material? Students will no longer be able to access it."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => { if (deleteMaterialId) { void handleDeleteMaterial(deleteMaterialId); setDeleteMaterialId(null); } }}
      />
    </div>
  );
}

function InstructorCourseContent({ courseId }: { courseId: string }) {
  const { data: modules = [], isLoading } = useModules(courseId);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  if (isLoading) return <div className="flex justify-center py-6"><Spinner className="size-5" /></div>;
  if (modules.length === 0) return <p className="text-sm text-muted-foreground py-6">No modules added yet.</p>;

  return (
    <div className="space-y-3 pt-4">
      {modules.map((mod) => (
        <InstructorModuleCard key={mod.id} module={mod} onLessonClick={setSelectedLesson} />
      ))}
      <LessonPreviewDialog
        lesson={selectedLesson}
        open={!!selectedLesson}
        onOpenChange={(v) => { if (!v) setSelectedLesson(null); }}
      />
    </div>
  );
}

function LessonPreviewDialog({ lesson, open, onOpenChange }: { lesson: Lesson | null; open: boolean; onOpenChange: (v: boolean) => void }) {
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

function InstructorModuleCard({ module, onLessonClick }: { module: Module; onLessonClick: (lesson: Lesson) => void }) {
  const { data: lessons = [] } = useLessons(module.id);
  const { data: quizzes = [] } = useQuizzes(module.id);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card>
        <CollapsibleTrigger className="w-full">
          <CardHeader className="py-3 cursor-pointer hover:bg-muted/50 transition-colors rounded-t-lg">
            <div className="flex items-center gap-2">
              {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              <CardTitle className="text-base text-left">{module.title}</CardTitle>
              <div className="ml-auto flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">{lessons.length} lessons</Badge>
                {quizzes.length > 0 && <Badge variant="outline" className="text-xs">{quizzes.length} quizzes</Badge>}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-2 pt-0 pb-4">
            {lessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => onLessonClick(lesson)}
                className="flex items-center gap-3 p-2 rounded hover:bg-muted w-full text-left transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{lesson.title}</p>
                  <p className="text-xs text-muted-foreground">Week {lesson.weekNumber}</p>
                </div>
                <Badge variant="outline" className="text-xs shrink-0">{lesson.contentType}</Badge>
                {lesson.contentUrl && lesson.contentType !== "link" && (
                  <QuickDownloadButton url={lesson.contentUrl} />
                )}
              </button>
            ))}
            {quizzes.map((quiz: Quiz) => (
              <div key={quiz.id} className="flex items-center gap-3 p-2 rounded bg-muted/50">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{quiz.title}</p>
                  <p className="text-xs text-muted-foreground">{quiz.questions.length} questions • {quiz.passingScore}% to pass</p>
                </div>
                <Badge variant="default" className="text-xs shrink-0">Quiz</Badge>
              </div>
            ))}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
