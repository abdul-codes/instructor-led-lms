import { Container, SectionHeading } from "./Container";

const steps = [
  {
    step: "01",
    title: "Get enrolled",
    description:
      "An administrator enrolls you in a cohort at your training center.",
  },
  {
    step: "02",
    title: "Learn weekly",
    description:
      "Work through modules and lessons week by week, at the course's pace.",
  },
  {
    step: "03",
    title: "Prove it",
    description:
      "Take quizzes, get graded instantly, and watch your progress grow.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-border/60 bg-muted/30 py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="From enrollment to certificate"
          description="Three steps, one clear path through the cohort."
        />
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((item) => (
            <li key={item.step} className="rounded-xl border bg-card p-6">
              <span className="font-heading text-sm font-semibold text-primary">
                {item.step}
              </span>
              <h3 className="mt-3 font-medium">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
