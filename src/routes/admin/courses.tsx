import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/courses")({
  component: CoursesLayout,
});

function CoursesLayout() {
  return <Outlet />;
}
