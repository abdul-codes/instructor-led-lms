import { BookOpen } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { usePublicCourses } from "@/hooks/usePublicCourses";

import { Container, SectionHeading } from "./Container";
import { EnrollButton } from "./EnrollDialog";

export function CoursesSection() {
  const { data: courses = [], isLoading } = usePublicCourses();

  return (
    <section id="courses" className="scroll-mt-20 border-y border-border/60 bg-muted/30 py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Course catalog"
          title="Cohorts you can join"
          description="Pick a course and request a seat — an administrator assigns you to a class."
        />

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="size-6" />
          </div>
        ) : courses.length === 0 ? (
          <p className="mx-auto mt-12 max-w-md text-center text-sm text-muted-foreground">
            No courses are open for enrollment right now. Please check back soon.
          </p>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col gap-3 rounded-xl border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <BookOpen className="size-5" />
                  </span>
                  <Badge variant="secondary">{course.level}</Badge>
                </div>
                <div className="space-y-1">
                  <h3 className="leading-snug font-medium">{course.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {course.description}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">
                    {course.durationWeeks} weeks
                  </span>
                  <EnrollButton size="sm" variant="outline" courseId={course.id}>
                    Enroll
                  </EnrollButton>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
