import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { Home, RotateCcw, SearchX, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFound,
  errorComponent: ErrorScreen,
});

function NotFound() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 py-10 text-center">
          <SearchX className="mx-auto size-10 text-muted-foreground/40" />
          <div className="space-y-1">
            <h1 className="text-xl font-semibold">Page not found</h1>
            <p className="text-sm text-muted-foreground">
              The page you are looking for doesn't exist or has moved.
            </p>
          </div>
          <Button render={<Link to="/" />}>
            <Home className="size-4" />
            Back to home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorScreen({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 py-10 text-center">
          <TriangleAlert className="mx-auto size-10 text-destructive/70" />
          <div className="space-y-1">
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">
              {error.message || "An unexpected error occurred."}
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <Button onClick={reset}>
              <RotateCcw className="size-4" />
              Try again
            </Button>
            <Button variant="outline" render={<Link to="/" />}>
              <Home className="size-4" />
              Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
