import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { AppShell } from "@/components/shared/AppShell";

export const Route = createFileRoute("/instructor")({
  component: InstructorLayout,
});

function InstructorLayout() {
  return (
    <ProtectedRoute allowedRoles={["instructor"]}>
      <AppShell>
        <Outlet />
      </AppShell>
    </ProtectedRoute>
  );
}
