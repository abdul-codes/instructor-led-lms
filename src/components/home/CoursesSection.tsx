import { Badge } from "@/components/ui/badge";

import { Container, SectionHeading } from "./Container";

const courses = [
  {
    title: "Python Fundamentals",
    category: "Programming",
    level: "Beginner",
    weeks: 6,
    modules: 5,
  },
  {
    title: "Web Development Bootcamp",
    category: "Web",
    level: "Intermediate",
    weeks: 10,
    modules: 8,
  },
  {
    title: "Data Analytics with SQL",
    category: "Data",
    level: "Intermediate",
    weeks: 8,
    modules: 6,
  },
  {
    title: "UI/UX Design Essentials",
    category: "Design",
    level: "Beginner",
    weeks: 6,
    modules: 5,
  },
  {
    title: "Cloud & DevOps Foundations",
    category: "Cloud",
    level: "Advanced",
    weeks: 12,
    modules: 9,
  },
  {
    title: "Cybersecurity Basics",
    category: "Security",
    level: "Beginner",
    weeks: 5,
    modules: 4,
  },
];

export function CoursesSection() {
  return (
    <section id="courses" className="scroll-mt-20 border-y border-border/60 bg-muted/30 py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Course catalog"
          title="Cohorts you can join"
          description="A preview of courses available across our training centers."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.title}
              className="group overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-32 items-end bg-gradient-to-br from-primary/25 via-primary/10 to-transparent p-4">
                <Badge variant="secondary">{course.category}</Badge>
              </div>
              <div className="space-y-3 p-4">
                <h3 className="leading-snug font-medium">{course.title}</h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{course.level}</span>
                  <span aria-hidden>·</span>
                  <span>{course.weeks} weeks</span>
                  <span aria-hidden>·</span>
                  <span>{course.modules} modules</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
