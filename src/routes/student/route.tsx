import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { AppShell } from "@/components/shared/AppShell";

export const Route = createFileRoute("/student")({
  component: StudentLayout,
});

function StudentLayout() {
  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <AppShell>
        <Outlet />
      </AppShell>
    </ProtectedRoute>
  );
}
