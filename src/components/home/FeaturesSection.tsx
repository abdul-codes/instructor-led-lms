import {
  Building2,
  CalendarDays,
  GraduationCap,
  Layers,
  LineChart,
  Sparkles,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { Container, SectionHeading } from "./Container";

const features = [
  {
    icon: CalendarDays,
    title: "Cohort scheduling",
    description:
      "Plan cohorts with start dates and keep every class on the same rhythm.",
  },
  {
    icon: GraduationCap,
    title: "Instructor assignment",
    description: "Assign the right instructor to every class and center.",
  },
  {
    icon: Layers,
    title: "Structured curriculum",
    description: "Organize courses into modules and week-by-week lessons.",
  },
  {
    icon: Sparkles,
    title: "AI quiz generation",
    description:
      "Turn lesson content into quizzes in seconds, then edit as needed.",
  },
  {
    icon: LineChart,
    title: "Progress & grading",
    description:
      "Automatic grading with per-student progress you can actually follow.",
  },
  {
    icon: Building2,
    title: "Multi-center management",
    description: "Run one center or many from a single, consistent place.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Features"
          title="Everything a cohort needs"
          description="Purpose-built for instructor-led training, not a generic course marketplace."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="transition-shadow hover:shadow-md">
              <CardContent className="space-y-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-4" />
                </span>
                <h3 className="font-medium">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
