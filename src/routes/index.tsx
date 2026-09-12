import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { Spinner } from "@/components/ui/spinner";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  return <Navigate to={`/${profile?.role ?? "login"}`} />;
}
