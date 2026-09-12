import { Navigate, Outlet } from "@tanstack/react-router";
import { useAuth } from "./useAuth";
import { Spinner } from "@/components/ui/spinner";

type ProtectedRouteProps = {
  allowedRoles: Array<"admin" | "instructor" | "student">;
  children?: React.ReactNode;
};

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { session, profile, loading } = useAuth();

  if (loading || (session && !profile)) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  if (!allowedRoles.includes(profile!.role)) {
    return <Navigate to={`/${profile!.role}`} />;
  }

  return <>{children ?? <Outlet />}</>;
}
