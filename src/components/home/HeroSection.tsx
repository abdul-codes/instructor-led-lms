import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import { Container } from "./Container";

const weeks = [
  { label: "Week 1 · Foundations", status: "done" as const },
  { label: "Week 2 · Core concepts", status: "done" as const },
  { label: "Week 3 · Applied practice", status: "active" as const },
  { label: "Week 4 · Capstone", status: "todo" as const },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <Container className="grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Badge variant="secondary" className="gap-1.5">
            <Sparkles className="size-3" />
            Instructor-led cohorts
          </Badge>
          <h1 className="mt-5 font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Instructor-led learning, organized for real cohorts.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Lectern gives admins, instructors, and students one place to run
            cohorts — structured weekly modules, assigned instructors, graded
            quizzes, and progress that is easy to follow.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              render={<Link to="/login" />}
            >
              Sign in
              <ArrowRight />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5 text-base"
              render={<a href="#courses" />}
            >
              Explore courses
            </Button>
          </div>
          <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="size-4" />
            Built for admins, instructors, and students
          </p>
        </div>

        <div className="relative animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Card className="w-full max-w-md shadow-xl shadow-primary/5">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Data Analytics — Spring</CardTitle>
                <Badge variant="secondary">Active</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Cohort progress</span>
                  <span className="tabular-nums">64%</span>
                </div>
                <Progress value={64} className="mt-2" />
              </div>

              <ul className="space-y-2">
                {weeks.map((week) => (
                  <li key={week.label} className="flex items-center gap-2 text-sm">
                    {week.status === "done" ? (
                      <CircleCheck className="size-4 text-primary" />
                    ) : week.status === "active" ? (
                      <span className="flex size-4 items-center justify-center">
                        <span className="size-2 rounded-full bg-primary" />
                      </span>
                    ) : (
                      <span className="size-4 rounded-full border border-border" />
                    )}
                    <span
                      className={
                        week.status === "todo" ? "text-muted-foreground" : ""
                      }
                    >
                      {week.label}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">Week 3 quiz</p>
                  <p className="text-xs text-muted-foreground">
                    Auto-graded · 92%
                  </p>
                </div>
                <Badge variant="secondary" className="ml-auto">
                  Passed
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="absolute -left-4 top-12 hidden rounded-xl border bg-background p-3 shadow-lg sm:block">
            <div className="flex items-center gap-2 text-xs">
              <CalendarDays className="size-4 text-primary" />
              <span className="font-medium">Starts Mon, 6 Oct</span>
            </div>
          </div>
          <div className="absolute -right-4 bottom-12 hidden rounded-xl border bg-background p-3 shadow-lg sm:block">
            <div className="flex items-center gap-2 text-xs">
              <TrendingUp className="size-4 text-primary" />
              <span className="font-medium">+18% this week</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
