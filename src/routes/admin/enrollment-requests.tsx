import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Copy, Inbox, UserCheck, UserMinus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { RowActions } from "@/components/shared/RowActions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useClasses } from "@/hooks/useClasses";
import {
  useApproveEnrollmentRequest,
  useEnrollmentRequests,
  useRejectEnrollmentRequest,
} from "@/hooks/useEnrollmentRequests";
import { cn } from "@/lib/utils";
import type { EnrollmentRequest } from "@/api/enrollment-requests";

export const Route = createFileRoute("/admin/enrollment-requests")({
  component: EnrollmentRequestsPage,
});

type StatusFilter = "all" | "pending" | "approved" | "rejected";

const statusFilters: StatusFilter[] = ["pending", "approved", "rejected", "all"];

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function EnrollmentRequestsPage() {
  const { data: requests = [], isLoading } = useEnrollmentRequests();
  const { data: classes = [] } = useClasses();
  const approve = useApproveEnrollmentRequest();
  const reject = useRejectEnrollmentRequest();

  const [filter, setFilter] = useState<StatusFilter>("pending");
  const [approving, setApproving] = useState<EnrollmentRequest | null>(null);
  const [classId, setClassId] = useState("");
  const [rejecting, setRejecting] = useState<EnrollmentRequest | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      all: requests.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    };
    for (const request of requests) result[request.status] += 1;
    return result;
  }, [requests]);

  const visible = useMemo(
    () => (filter === "all" ? requests : requests.filter((r) => r.status === filter)),
    [requests, filter],
  );

  const availableClasses = useMemo(
    () =>
      approving ? classes.filter((c) => c.courseId === approving.courseId) : [],
    [approving, classes],
  );

  const selectedClass = availableClasses.find((c) => c.id === classId);

  async function handleApprove() {
    if (!approving || !classId) return;
    try {
      const result = await approve.mutateAsync({ id: approving.id, classId });
      setApproving(null);
      setClassId("");
      setInviteUrl(result.inviteUrl);
      toast.success("Enrollment approved — login invite created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to approve");
    }
  }

  async function handleReject() {
    if (!rejecting) return;
    try {
      await reject.mutateAsync(rejecting.id);
      toast.success("Request rejected");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject");
    } finally {
      setRejecting(null);
    }
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Invite link copied");
    } catch {
      toast.error("Couldn't copy — select the link manually");
    }
  }

  const columns = useMemo<Column<EnrollmentRequest>[]>(
    () => [
      {
        key: "fullName",
        header: "Applicant",
        render: (row) => (
          <div>
            <p className="font-medium leading-none">{row.fullName}</p>
            <p className="mt-1 text-xs text-muted-foreground">{row.email}</p>
          </div>
        ),
      },
      {
        key: "courseTitle",
        header: "Course",
        render: (row) => row.courseTitle ?? "—",
      },
      { key: "phone", header: "Phone", render: (row) => row.phone ?? "—" },
      {
        key: "status",
        header: "Status",
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "createdAt",
        header: "Submitted",
        render: (row) => (
          <span className="text-muted-foreground">{formatDate(row.createdAt)}</span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        className: "w-16 text-right",
        render: (row) =>
          row.status === "pending" ? (
            <RowActions
              actions={[
                {
                  label: "Approve",
                  icon: <UserCheck className="size-4" />,
                  onClick: () => {
                    setApproving(row);
                    setClassId("");
                  },
                },
                {
                  label: "Reject",
                  icon: <UserMinus className="size-4" />,
                  variant: "destructive",
                  separator: true,
                  onClick: () => setRejecting(row),
                },
              ]}
            />
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enrollment Requests"
        description="Review applications and assign each student to a class"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Enrollment Requests" },
        ]}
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
        data={visible}
        isLoading={isLoading}
        emptyMessage={
          filter === "pending"
            ? "No pending requests. New enrollment applications will appear here."
            : `No ${filter} requests.`
        }
        emptyIcon={<Inbox className="size-10 text-muted-foreground/30" />}
        showNumber
        searchPlaceholder="Search by name, email, or course..."
        searchKeys={["fullName", "email", "courseTitle", "status"]}
      />

      {/* Approve dialog */}
      <Dialog
        open={!!approving}
        onOpenChange={(v) => {
          if (!v) {
            setApproving(null);
            setClassId("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve enrollment</DialogTitle>
          </DialogHeader>
          {approving && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/50 px-3 py-2">
                <p className="text-sm font-medium">{approving.fullName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {approving.email} · {approving.courseTitle ?? "Unknown course"}
                </p>
              </div>

              <FieldGroup>
                <Field>
                  <FieldLabel>Assign a class</FieldLabel>
                  {availableClasses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No classes exist for this course yet. Create a class first,
                      then approve.
                    </p>
                  ) : (
                    <Select
                      value={classId}
                      onValueChange={(v) => v && setClassId(v)}
                    >
                      <SelectTrigger>
                        <span className={cn(!classId && "text-muted-foreground")}>
                          {selectedClass?.className ?? "Select class"}
                        </span>
                      </SelectTrigger>
                      <SelectContent>
                        {availableClasses.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id}>
                            {cls.className}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Field>
                <Button
                  onClick={handleApprove}
                  disabled={!classId || approve.isPending}
                  className="w-full"
                >
                  {approve.isPending ? "Approving…" : "Approve & create login"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Creates the student account and a one-time link to set a
                  password.
                </p>
              </FieldGroup>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Invite link dialog */}
      <Dialog
        open={!!inviteUrl}
        onOpenChange={(v) => {
          if (!v) setInviteUrl(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Student invited</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Check className="size-4 shrink-0" />
              <span>Account created and enrolled. Share this link so they can set a password.</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2">
              <code className="flex-1 truncate text-xs">{inviteUrl}</code>
              <Button
                size="icon-sm"
                variant="outline"
                onClick={copyInvite}
                aria-label="Copy invite link"
              >
                <Copy className="size-3.5" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              The link expires in 7 days. Once email is configured, this is sent
              automatically.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!rejecting}
        onOpenChange={(v) => {
          if (!v) setRejecting(null);
        }}
        title="Reject request"
        description={`Reject the enrollment request from ${rejecting?.fullName ?? "this applicant"}? They won't be enrolled.`}
        confirmLabel="Reject"
        variant="destructive"
        onConfirm={() => {
          void handleReject();
        }}
      />
    </div>
  );
}
