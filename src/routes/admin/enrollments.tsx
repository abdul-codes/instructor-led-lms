import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEnrollments, useUpdateEnrollment } from "@/hooks/useEnrollments";
import { useProfiles } from "@/hooks/useProfiles";
import { useClasses } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { RowActions } from "@/components/shared/RowActions";
import { CreateEnrollmentForm } from "@/components/admin/CreateEnrollmentForm";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Pencil, UserMinus, UserPlus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Enrollment } from "@/api/enrollments";

export const Route = createFileRoute("/admin/enrollments")({
  component: EnrollmentsPage,
});

type StatusFilter = "all" | "active" | "dropped" | "completed";

type EnrollmentRow = Enrollment & {
  studentName: string;
  studentEmail: string;
  className: string;
  courseName: string;
};

const statusFilters: StatusFilter[] = ["all", "active", "dropped", "completed"];

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// --- Edit Enrollment Dialog (change class / status, student is fixed) ---
const editSchema = z.object({
  class_id: z.string().min(1, "Class is required"),
  status: z.enum(["active", "dropped", "completed"]),
});

function EditEnrollmentForm({
  enrollment,
  studentLabel,
  onSuccess,
}: {
  enrollment: Enrollment;
  studentLabel: string;
  onSuccess: () => void;
}) {
  const updateEnrollment = useUpdateEnrollment();
  const { data: classes = [] } = useClasses();

  const {
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof editSchema>>({
    resolver: zodResolver(editSchema),
    defaultValues: { class_id: enrollment.class_id, status: enrollment.status },
  });

  const classValue = useWatch({ control, name: "class_id" });
  const statusValue = useWatch({ control, name: "status" });

  async function onSubmit(values: z.infer<typeof editSchema>) {
    try {
      await updateEnrollment.mutateAsync({ id: enrollment.id, data: values });
      toast.success("Enrollment updated");
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update enrollment");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        <div className="rounded-lg border bg-muted/50 px-3 py-2">
          <p className="text-xs text-muted-foreground">Student</p>
          <p className="text-sm font-medium">{studentLabel}</p>
        </div>
        <Field data-invalid={!!errors.class_id}>
          <FieldLabel>Class</FieldLabel>
          <Select value={classValue} onValueChange={(v) => v && setValue("class_id", v)}>
            <SelectTrigger aria-invalid={!!errors.class_id}>
              <span className={cn(!classValue && "text-muted-foreground")}>
                {classValue ? classes.find((c) => c.id === classValue)?.class_name ?? "Select class" : "Select class"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {classes.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>{cls.class_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.class_id ? [errors.class_id] : []} />
        </Field>
        <Field data-invalid={!!errors.status}>
          <FieldLabel>Status</FieldLabel>
          <Select value={statusValue} onValueChange={(v) => v && setValue("status", v as "active" | "dropped" | "completed")}>
            <SelectTrigger aria-invalid={!!errors.status}>
              <span className="capitalize">{statusValue}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="dropped">Dropped</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <FieldError errors={errors.status ? [errors.status] : []} />
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </FieldGroup>
    </form>
  );
}

// --- Main Page ---
function EnrollmentsPage() {
  const { data: enrollments = [], isLoading } = useEnrollments();
  const { data: profiles = [] } = useProfiles();
  const { data: classes = [] } = useClasses();
  const { data: courses = [] } = useCourses();
  const updateEnrollment = useUpdateEnrollment();

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [editing, setEditing] = useState<EnrollmentRow | null>(null);
  const [toggleTarget, setToggleTarget] = useState<{ id: string; next: "active" | "dropped"; studentName: string } | null>(null);

  const profileById = useMemo(() => new Map(profiles.map((p) => [p.id, p])), [profiles]);
  const classById = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const courseById = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const rows = useMemo<EnrollmentRow[]>(() => {
    return enrollments.map((e) => {
      const student = profileById.get(e.student_id);
      const cls = classById.get(e.class_id);
      const course = cls ? courseById.get(cls.course_id) : undefined;
      return {
        ...e,
        studentName: student?.full_name ?? "Unknown",
        studentEmail: student?.email ?? "",
        className: cls?.class_name ?? "—",
        courseName: course?.title ?? "—",
      };
    });
  }, [enrollments, profileById, classById, courseById]);

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = { all: rows.length, active: 0, dropped: 0, completed: 0 };
    for (const row of rows) result[row.status] += 1;
    return result;
  }, [rows]);

  const visibleRows = useMemo(
    () => (filter === "all" ? rows : rows.filter((r) => r.status === filter)),
    [rows, filter],
  );

  async function handleToggleStatus() {
    if (!toggleTarget) return;
    const { id, next, studentName } = toggleTarget;
    try {
      await updateEnrollment.mutateAsync({ id, data: { status: next } });
      toast.success(next === "active" ? `${studentName} reactivated` : `${studentName} dropped from class`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update enrollment");
    } finally {
      setToggleTarget(null);
    }
  }

  const columns = useMemo<Column<EnrollmentRow>[]>(() => [
    {
      key: "studentName",
      header: "Student",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="text-xs">
              {row.studentName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium leading-none">{row.studentName}</p>
            {row.studentEmail && <p className="text-xs text-muted-foreground mt-0.5">{row.studentEmail}</p>}
          </div>
        </div>
      ),
    },
    {
      key: "className",
      header: "Class",
      render: (row) => (
        <Link
          to="/admin/classes/$classId"
          params={{ classId: row.class_id }}
          className="font-medium hover:underline"
        >
          {row.className}
        </Link>
      ),
    },
    { key: "courseName", header: "Course" },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "enrolled_at",
      header: "Enrolled",
      render: (row) => <span className="text-muted-foreground">{formatDate(row.enrolled_at)}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-16 text-right",
      render: (row) => (
        <RowActions
          actions={[
            { label: "Edit", icon: <Pencil className="size-4" />, onClick: () => setEditing(row) },
            row.status === "active"
              ? {
                  label: "Drop",
                  icon: <UserMinus className="size-4" />,
                  variant: "destructive" as const,
                  separator: true,
                  onClick: () => setToggleTarget({ id: row.id, next: "dropped", studentName: row.studentName }),
                }
              : {
                  label: "Reactivate",
                  icon: <RotateCcw className="size-4" />,
                  separator: true,
                  onClick: () => setToggleTarget({ id: row.id, next: "active", studentName: row.studentName }),
                },
          ]}
        />
      ),
    },
  ], []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enrollments"
        description="Manage student enrollments across all classes"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Enrollments" },
        ]}
        action={
          <Dialog open={enrollOpen} onOpenChange={setEnrollOpen}>
            <DialogTrigger render={<Button />}>
              <UserPlus className="size-4" />
              Enroll Student
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Enroll Student</DialogTitle>
              </DialogHeader>
              <CreateEnrollmentForm onSuccess={() => setEnrollOpen(false)} />
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {statusFilters.map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(s)}
            className="capitalize"
          >
            {s} ({counts[s]})
          </Button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={visibleRows}
        isLoading={isLoading}
        emptyMessage={
          filter === "all"
            ? "No enrollments yet. Enroll your first student to get started."
            : `No ${filter} enrollments.`
        }
        emptyIcon={<UserPlus className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search by student, class, or course..."
        searchKeys={["studentName", "studentEmail", "className", "courseName", "status"]}
      />

      <Dialog open={!!editing} onOpenChange={(v) => { if (!v) setEditing(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Enrollment</DialogTitle>
          </DialogHeader>
          {editing && (
            <EditEnrollmentForm
              key={editing.id}
              enrollment={editing}
              studentLabel={editing.studentEmail ? `${editing.studentName} • ${editing.studentEmail}` : editing.studentName}
              onSuccess={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toggleTarget}
        onOpenChange={(v) => { if (!v) setToggleTarget(null); }}
        title={toggleTarget?.next === "active" ? "Reactivate Student" : "Drop Student"}
        description={
          toggleTarget?.next === "active"
            ? `Are you sure you want to reactivate ${toggleTarget?.studentName ?? "this student"}? They will regain access to the class content.`
            : `Are you sure you want to drop ${toggleTarget?.studentName ?? "this student"} from the class? They will lose access to the class content.`
        }
        confirmLabel={toggleTarget?.next === "active" ? "Reactivate" : "Drop"}
        variant={toggleTarget?.next === "active" ? "default" : "destructive"}
        onConfirm={() => { void handleToggleStatus(); }}
      />
    </div>
  );
}
