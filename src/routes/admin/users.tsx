import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useProfiles } from "@/hooks/useProfiles";
import { useCenters } from "@/hooks/useCenters";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { Plus, Users } from "lucide-react";
import type { Profile } from "@/api/profiles";

export const Route = createFileRoute("/admin/users")({
  component: UsersPage,
});

function UsersPage() {
  const { data: users = [], isLoading } = useProfiles();
  const { data: centers = [] } = useCenters();
  const [open, setOpen] = useState(false);

  const columns = useMemo<Column<Profile>[]>(() => {
    const centerName = new Map(centers.map((c) => [c.id, c.name]));
    return [
      {
        key: "fullName",
        header: "Name",
        render: (row) => (
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-medium">
              {row.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <span className="font-medium">{row.fullName}</span>
          </div>
        ),
      },
      { key: "email", header: "Email" },
      {
        key: "role",
        header: "Role",
        render: (row) => (
          <Badge variant={row.role === "instructor" ? "default" : "secondary"} className="capitalize">
            {row.role}
          </Badge>
        ),
      },
      {
        key: "centerId",
        header: "Center",
        render: (row) => (row.centerId ? (centerName.get(row.centerId) ?? "—") : "—"),
      },
      { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    ];
  }, [centers]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage instructors and students across all centers"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Users" },
        ]}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Add User
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create User</DialogTitle>
              </DialogHeader>
              <CreateUserForm onSuccess={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable
        columns={columns}
        data={users as Profile[]}
        isLoading={isLoading}
        emptyMessage="No users found. Add your first user to get started."
        emptyIcon={<Users className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search users..."
        searchKeys={["fullName", "email", "role"]}
      />
    </div>
  );
}
