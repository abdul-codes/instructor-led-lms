import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { useStudentEnrollments } from "@/hooks/useEnrollments";
import { useMyClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateOnly } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { GraduationCap, Calendar, BookOpen, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/student/")({
  component: StudentDashboard,
});

function StudentDashboard() {
  const { profile } = useAuth();
  const { data: enrollments = [], isLoading: enrollmentsLoading } = useStudentEnrollments(profile?.id);
  const { data: classes = [], isLoading: classesLoading } = useMyClasses();
  const { data: courses = [], isLoading: coursesLoading } = useCourses();

  const isLoading = enrollmentsLoading || classesLoading || coursesLoading;

  const enrolledClasses = enrollments.map((enrollment) => {
    const cls = classes.find((c) => c.id === enrollment.classId);
    const course = cls ? courses.find((cr) => cr.id === cls.courseId) : null;
    return {
      enrollment,
      class: cls,
      course,
    };
  }).filter((item) => item.class);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {profile?.fullName?.split(" ")[0] ?? "Student"}
        </h1>
        <p className="text-sm text-muted-foreground">
          View your enrolled classes and course materials.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : enrolledClasses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="size-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">You are not enrolled in any classes yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {enrolledClasses.map(({ enrollment, class: cls, course }) => (
            <Card key={enrollment.id} className="group hover:shadow-md transition-all duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{cls?.className}</CardTitle>
                  <StatusBadge status={enrollment.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <BookOpen className="size-3.5" />
                    <span>{course?.title ?? "Unknown Course"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="size-3.5" />
                    <span>{formatDateOnly(cls?.startDate)}</span>
                  </div>
                </div>

                {course && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-medium">{course.durationWeeks} weeks</span>
                  </div>
                )}

                <Button variant="outline" size="sm" className="w-full" render={<Link to="/student/classes/$classId" params={{ classId: enrollment.classId }} />}>
                  View Class
                  <ArrowRight className="size-3 ml-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
