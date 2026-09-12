import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useCourses } from "@/hooks/useCourses";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateCourseForm } from "@/components/admin/CreateCourseForm";
import { EditCourseForm } from "@/components/admin/EditCourseForm";
import { Plus, Pencil, BookOpen } from "lucide-react";
import type { Course } from "@/api/courses";

export const Route = createFileRoute("/admin/courses/")({
  component: CoursesIndexPage,
});

function CoursesIndexPage() {
  const { data: courses = [], isLoading } = useCourses();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const columns: Column<Course>[] = [
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <Link
          to="/admin/courses/$courseId"
          params={{ courseId: row.id }}
          className="font-medium text-foreground hover:underline"
        >
          {row.title}
        </Link>
      ),
    },
    { key: "level", header: "Level" },
    { key: "duration_weeks", header: "Duration", render: (row) => `${row.duration_weeks} weeks` },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              setEditingCourse(row);
              setEditOpen(true);
            }}
          >
            <Pencil className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        description="Manage available courses and curriculum"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Courses" },
        ]}
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Add Course
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Course</DialogTitle>
              </DialogHeader>
              <CreateCourseForm onSuccess={() => setCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable
        columns={columns}
        data={courses as Course[]}
        isLoading={isLoading}
        emptyMessage="No courses found. Create your first course to build your curriculum."
        emptyIcon={<BookOpen className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search courses..."
        searchKeys={["title", "level"]}
      />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
          </DialogHeader>
          {editingCourse && <EditCourseForm course={editingCourse} onSuccess={() => setEditOpen(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
