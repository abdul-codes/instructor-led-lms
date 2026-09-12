import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { AppShell } from "@/components/shared/AppShell";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AppShell>
        <Outlet />
      </AppShell>
    </ProtectedRoute>
  );
}
