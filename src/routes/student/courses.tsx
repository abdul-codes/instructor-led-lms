import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { useStudentEnrollments } from "@/hooks/useEnrollments";
import { useClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import type { Course } from "@/api/courses";

export const Route = createFileRoute("/student/courses")({
  component: StudentCoursesPage,
});

function StudentCoursesPage() {
  const { profile } = useAuth();
  const { data: enrollments = [], isLoading: enrollmentsLoading } = useStudentEnrollments(profile?.id);
  const { data: classes = [], isLoading: classesLoading } = useClasses();
  const { data: courses = [], isLoading: coursesLoading } = useCourses();

  const isLoading = enrollmentsLoading || classesLoading || coursesLoading;

  const enrollmentClassPairs = enrollments
    .map((e) => ({ enrollment: e, cls: classes.find((c) => c.id === e.class_id) }))
    .filter((p) => p.cls);

  const uniqueCourses: (Course & { classId?: string })[] = [];
  const seen = new Set<string>();
  for (const { cls } of enrollmentClassPairs) {
    const course = courses.find((c) => c.id === cls!.course_id);
    if (course && !seen.has(course.id)) {
      seen.add(course.id);
      uniqueCourses.push({ ...course, classId: cls!.id });
    }
  }

  const columns: Column<Course & { classId?: string }>[] = [
    {
      key: "title",
      header: "Title",
      render: (row) => row.classId ? (
        <Link to="/student/classes/$classId" params={{ classId: row.classId }} className="font-medium text-foreground hover:underline">
          {row.title}
        </Link>
      ) : row.title,
    },
    { key: "level", header: "Level" },
    { key: "duration_weeks", header: "Duration", render: (row) => `${row.duration_weeks} weeks` },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      render: (row) => row.classId ? (
        <Button variant="outline" size="sm" render={<Link to="/student/classes/$classId" params={{ classId: row.classId }} />}>
          View
        </Button>
      ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        description="Courses you are enrolled in"
        breadcrumbs={[
          { label: "My Classes", href: "/student" },
          { label: "Courses" },
        ]}
      />
      <DataTable
        columns={columns}
        data={uniqueCourses as (Course & { classId?: string })[]}
        isLoading={isLoading}
        emptyMessage="No enrolled courses found."
        emptyIcon={<BookOpen className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search courses..."
        searchKeys={["title", "level"]}
      />
    </div>
  );
}
