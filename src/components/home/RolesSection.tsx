import { BookOpen, Presentation, ShieldCheck } from "lucide-react";

import { Container, SectionHeading } from "./Container";

const roles = [
  {
    icon: ShieldCheck,
    title: "Admins",
    description:
      "Create centers, courses, classes, and enrollments — and manage instructors and students across every center.",
  },
  {
    icon: Presentation,
    title: "Instructors",
    description:
      "Run your assigned classes, share course materials, and build quizzes for each module.",
  },
  {
    icon: BookOpen,
    title: "Students",
    description:
      "Follow your cohort's weekly lessons, take quizzes, and keep track of your progress.",
  },
];

export function RolesSection() {
  return (
    <section id="roles" className="scroll-mt-20 py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Built for every role"
          title="One platform, three clear roles"
          description="Each person sees exactly what they need — nothing more."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {roles.map((role) => (
            <div key={role.title} className="rounded-xl border bg-card p-6">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <role.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-medium">
                {role.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {role.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
