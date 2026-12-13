import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useClasses } from "@/hooks/useClasses";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateOnly } from "@/lib/date";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateClassForm } from "@/components/admin/CreateClassForm";
import { EditClassForm } from "@/components/admin/EditClassForm";
import { Plus, Pencil, GraduationCap } from "lucide-react";
import type { Class } from "@/api/classes";

export const Route = createFileRoute("/admin/classes/")({
  component: ClassesPage,
});

function ClassesPage() {
  const { data: classes = [], isLoading } = useClasses();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  const columns: Column<Class>[] = [
    {
      key: "className",
      header: "Class Name",
      render: (row) => (
        <Link
          to="/admin/classes/$classId"
          params={{ classId: row.id }}
          className="font-medium text-foreground hover:underline"
        >
          {row.className}
        </Link>
      ),
    },
    { key: "startDate", header: "Start Date", render: (row) => formatDateOnly(row.startDate) },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <Button variant="ghost" size="icon-sm" onClick={() => { setEditingClass(row); setEditOpen(true); }}>
          <Pencil className="size-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes"
        description="Manage all classes and schedules"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Classes" },
        ]}
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Add Class
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Class</DialogTitle>
              </DialogHeader>
              <CreateClassForm onSuccess={() => setCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable
        columns={columns}
        data={classes as Class[]}
        isLoading={isLoading}
        emptyMessage="No classes found. Create your first class to start scheduling."
        emptyIcon={<GraduationCap className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search classes..."
        searchKeys={["className"]}
      />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
          </DialogHeader>
          {editingClass && <EditClassForm classItem={editingClass} onSuccess={() => setEditOpen(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
