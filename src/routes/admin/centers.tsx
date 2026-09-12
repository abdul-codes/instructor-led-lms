import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useCenters } from "@/hooks/useCenters";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateCenterForm } from "@/components/admin/CreateCenterForm";
import { EditCenterForm } from "@/components/admin/EditCenterForm";
import { Plus, Pencil, Building2 } from "lucide-react";
import type { Center } from "@/api/centers";

export const Route = createFileRoute("/admin/centers")({
  component: CentersPage,
});

function CentersPage() {
  const { data: centers = [], isLoading } = useCenters();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<Center | null>(null);

  const columns: Column<Center>[] = [
    { key: "name", header: "Name" },
    { key: "address", header: "Address" },
    { key: "city", header: "City" },
    { key: "state", header: "State" },
    { key: "phone", header: "Phone" },
    {
      key: "actions",
      header: "",
      render: (row) => (
        <Button variant="ghost" size="icon-sm" onClick={() => { setEditingCenter(row); setEditOpen(true); }}>
          <Pencil className="size-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Centers"
        description="Manage training centers and locations"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Centers" },
        ]}
        action={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="size-4" />
              Add Center
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Center</DialogTitle>
              </DialogHeader>
              <CreateCenterForm onSuccess={() => setCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        }
      />
      <DataTable
        columns={columns}
        data={centers as Center[]}
        isLoading={isLoading}
        emptyMessage="No centers found. Create your first training center to get started."
        emptyIcon={<Building2 className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search centers..."
        searchKeys={["name", "city", "state", "address"]}
      />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Center</DialogTitle>
          </DialogHeader>
          {editingCenter && <EditCenterForm center={editingCenter} onSuccess={() => setEditOpen(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
