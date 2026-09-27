import { Container } from "./Container";

const stats = [
  { value: "1,200+", label: "Learners" },
  { value: "48", label: "Active cohorts" },
  { value: "120", label: "Courses" },
  { value: "86", label: "Instructors" },
  { value: "12", label: "Training centers" },
];

export function StatsSection() {
  return (
    <section className="border-y border-border/60 bg-muted/30">
      <Container className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="font-heading text-3xl font-semibold tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
