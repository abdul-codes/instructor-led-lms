import { createFileRoute } from "@tanstack/react-router";
import { useCourses } from "@/hooks/useCourses";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BookOpen } from "lucide-react";
import type { Course } from "@/api/courses";

export const Route = createFileRoute("/instructor/courses")({
  component: InstructorCoursesPage,
});

const columns: Column<Course>[] = [
  { key: "title", header: "Title" },
  { key: "description", header: "Description", className: "max-w-xs truncate" },
  { key: "level", header: "Level" },
  { key: "duration_weeks", header: "Duration", render: (row) => `${row.duration_weeks} weeks` },
  { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
];

function InstructorCoursesPage() {
  const { data: courses = [], isLoading } = useCourses();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Catalog"
        description="Browse all available courses"
        breadcrumbs={[
          { label: "My Classes", href: "/instructor" },
          { label: "Courses" },
        ]}
      />
      <DataTable
        columns={columns}
        data={courses as Course[]}
        isLoading={isLoading}
        emptyMessage="No courses available."
        emptyIcon={<BookOpen className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search courses..."
        searchKeys={["title", "level"]}
      />
    </div>
  );
}
