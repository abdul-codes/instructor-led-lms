import { Cloud, Code2, Database, Globe, Palette, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { Container, SectionHeading } from "./Container";

const courses = [
  {
    icon: Code2,
    title: "Python Fundamentals",
    category: "Programming",
    level: "Beginner",
    weeks: 6,
    modules: 5,
  },
  {
    icon: Globe,
    title: "Web Development Bootcamp",
    category: "Web",
    level: "Intermediate",
    weeks: 10,
    modules: 8,
  },
  {
    icon: Database,
    title: "Data Analytics with SQL",
    category: "Data",
    level: "Intermediate",
    weeks: 8,
    modules: 6,
  },
  {
    icon: Palette,
    title: "UI/UX Design Essentials",
    category: "Design",
    level: "Beginner",
    weeks: 6,
    modules: 5,
  },
  {
    icon: Cloud,
    title: "Cloud & DevOps Foundations",
    category: "Cloud",
    level: "Advanced",
    weeks: 12,
    modules: 9,
  },
  {
    icon: ShieldCheck,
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
              className="group flex flex-col gap-3 rounded-xl border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <course.icon className="size-5" />
                </span>
                <Badge variant="secondary">{course.category}</Badge>
              </div>
              <h3 className="leading-snug font-medium">{course.title}</h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>{course.level}</span>
                <span aria-hidden>·</span>
                <span>{course.weeks} weeks</span>
                <span aria-hidden>·</span>
                <span>{course.modules} modules</span>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
