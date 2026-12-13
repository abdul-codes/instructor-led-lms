import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { useMyClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { useCenters } from "@/hooks/useCenters";
import { useEnrollments } from "@/hooks/useEnrollments";
import { useProfiles } from "@/hooks/useProfiles";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateOnly } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { GraduationCap, ChevronDown, Users, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/instructor/")({
  component: InstructorDashboard,
});

function InstructorDashboard() {
  const { profile } = useAuth();
  const { data: classes = [], isLoading: classesLoading } = useMyClasses();
  const { data: courses = [], isLoading: coursesLoading } = useCourses();
  const { data: centers = [], isLoading: centersLoading } = useCenters();
  const { data: enrollments = [], isLoading: enrollmentsLoading } = useEnrollments();
  const { data: allProfiles = [], isLoading: profilesLoading } = useProfiles();

  const isLoading = classesLoading || coursesLoading || centersLoading || enrollmentsLoading || profilesLoading;

  const myClasses = classes.filter((cls) => cls.instructorId === profile?.id);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {profile?.fullName?.split(" ")[0] ?? "Instructor"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your classes and course materials.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : myClasses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="size-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">You are not assigned to any classes yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {myClasses.map((cls) => {
            const course = courses.find((c) => c.id === cls.courseId);
            const center = centers.find((c) => c.id === cls.centerId);
            const classEnrollments = enrollments.filter((e) => e.classId === cls.id);

            return (
              <Card key={cls.id} className="group hover:shadow-md transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{cls.className}</CardTitle>
                    <StatusBadge status={cls.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <GraduationCap className="size-3.5" />
                      <span>{course?.title ?? "Unknown Course"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="size-3.5" />
                      <span>{center?.name ?? "Unknown Center"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Start Date</span>
                    <span className="font-medium">{formatDateOnly(cls.startDate)}</span>
                  </div>

                  <Button variant="outline" size="sm" className="w-full" render={<Link to="/instructor/classes/$classId" params={{ classId: cls.id }} />}>
                    Manage Materials
                    <ArrowRight className="size-3 ml-1" />
                  </Button>

                  <Collapsible>
                    <CollapsibleTrigger className="w-full">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-1">
                        <ChevronDown className="size-3.5" />
                        <Users className="size-3.5" />
                        <span>Students</span>
                        <Badge variant="secondary" className="ml-auto text-xs">{classEnrollments.length}</Badge>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <ScrollArea className="max-h-48 mt-2">
                        <div className="space-y-2">
                          {classEnrollments.length === 0 ? (
                            <p className="text-xs text-muted-foreground text-center py-2">No students enrolled</p>
                          ) : (
                            classEnrollments.map((enrollment) => {
                              const student = allProfiles.find((p) => p.id === enrollment.studentId);
                              return (
                                <div key={enrollment.id} className="flex items-center gap-2 py-1">
                                  <Avatar className="size-6">
                                    <AvatarFallback className="text-[10px]">
                                      {student?.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm flex-1 truncate">{student?.fullName ?? "Unknown"}</span>
                                  <StatusBadge status={enrollment.status} className="text-[10px] px-1.5 py-0" />
                                </div>
                              );
                            })
                          )}
                        </div>
                      </ScrollArea>
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
