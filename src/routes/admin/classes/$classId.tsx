import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { useCenters } from "@/hooks/useCenters";
import { useEnrollments } from "@/hooks/useEnrollments";
import { useProfiles } from "@/hooks/useProfiles";
import { useModules } from "@/hooks/useModules";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateOnly } from "@/lib/date";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, BookOpen, ArrowLeft, Calendar, Clock, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/admin/classes/$classId")({
  component: AdminClassDetailPage,
});

function AdminClassDetailPage() {
  const { classId } = useParams({ from: "/admin/classes/$classId" });
  const { data: classes = [], isLoading: classesLoading } = useClasses();
  const { data: courses = [] } = useCourses();
  const { data: centers = [] } = useCenters();
  const { data: enrollments = [] } = useEnrollments();
  const { data: allProfiles = [] } = useProfiles();
  const { data: modules = [] } = useModules(undefined);

  const classItem = classes.find((c) => c.id === classId);
  const course = classItem ? courses.find((c) => c.id === classItem.courseId) : null;
  const center = classItem ? centers.find((c) => c.id === classItem.centerId) : null;
  const instructor = classItem ? allProfiles.find((p) => p.id === classItem.instructorId) : null;
  const classEnrollments = enrollments.filter((e) => e.classId === classId);
  const classModules = course ? modules.filter((m) => m.courseId === course.id) : [];

  if (classesLoading) {
    return <div className="flex justify-center py-12"><Spinner className="size-6" /></div>;
  }

  if (!classItem) {
    return <div className="text-center py-12 text-muted-foreground">Class not found.</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={classItem.className}
        description={`${course?.title ?? "Unknown Course"} • ${center?.name ?? "Unknown Center"}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Classes", href: "/admin/classes" },
          { label: classItem.className },
        ]}
        action={
          <Button variant="outline" render={<Link to="/admin/classes" />}>
            <ArrowLeft className="size-4" />
            Back to Classes
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <Users className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{classEnrollments.length}</p>
                <p className="text-xs text-muted-foreground">Enrolled Students</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                <BookOpen className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{classModules.length}</p>
                <p className="text-xs text-muted-foreground">Course Modules</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                <StatusBadge status={classItem.status} className="text-sm px-3 py-1" />
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-xs text-muted-foreground">{classItem.status}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students ({classEnrollments.length})</TabsTrigger>
          <TabsTrigger value="modules">Course Content ({classModules.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="pt-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground">Class Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Start Date</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateOnly(classItem.startDate, {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Duration</p>
                        <p className="text-xs text-muted-foreground">{course?.durationWeeks ?? "—"} weeks</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground">Assigned To</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">
                          {instructor?.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{instructor?.fullName ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">Instructor</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                        {center?.name?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{center?.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">Center</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Enrolled Students</h3>
                <Link to="/admin/enrollments" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Manage enrollments <ArrowRight className="size-3" />
                </Link>
              </div>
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

        <TabsContent value="modules">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <p className="text-xs text-muted-foreground">
                Content from the course {course ? `“${course.title}”` : ""} — managed under Courses.
              </p>
              {classModules.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <BookOpen className="size-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No modules added to this course yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {classModules.map((mod, index) => (
                    <div key={mod.id} className="flex items-center gap-3 p-3 rounded-lg border">
                      <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{mod.title}</p>
                        {mod.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{mod.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
