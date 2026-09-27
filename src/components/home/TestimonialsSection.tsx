import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Container, SectionHeading } from "./Container";

const testimonials = [
  {
    name: "Amara O.",
    role: "Student, Lagos Center",
    initials: "AO",
    quote:
      "The cohort structure kept me accountable. Weekly modules and quizzes made it easy to actually finish.",
  },
  {
    name: "Daniel R.",
    role: "Instructor",
    initials: "DR",
    quote:
      "Assigning classes, sharing materials, and generating quizzes used to take hours. Now it is a few clicks.",
  },
  {
    name: "Priya S.",
    role: "Program Admin",
    initials: "PS",
    quote:
      "Managing students across three centers from one dashboard finally feels manageable.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Testimonials"
          title="Loved by cohorts"
          description="Illustrative examples from our pilot programs."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col gap-4 rounded-xl border bg-card p-6"
            >
              <blockquote className="text-sm text-muted-foreground">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="text-xs">
                    {t.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
