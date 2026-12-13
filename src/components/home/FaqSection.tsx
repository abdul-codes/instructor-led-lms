import { ChevronDown } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { Container, SectionHeading } from "./Container";

const faqs = [
  {
    q: "Who can create an account?",
    a: "Accounts are provisioned by an administrator at your training center. There is no public sign-up — your admin enrolls you in a cohort and gives you credentials.",
  },
  {
    q: "What does a course include?",
    a: "Each course is organized into modules and week-by-week lessons. Lessons can be text, video, documents, slides, or external links, and modules can include graded quizzes.",
  },
  {
    q: "How are quizzes graded?",
    a: "Most quizzes are graded automatically the moment you submit, and you see your score against the passing mark. Instructors can generate questions with AI and edit them before publishing.",
  },
  {
    q: "Are classes tied to a physical center?",
    a: "Yes. Classes belong to a training center and have a scheduled start date, so learners and instructors always know where and when a cohort runs.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Lectern runs in your browser on desktop, tablet, and mobile — there is nothing to install.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-y border-border/60 bg-muted/30 py-20 lg:py-24">
      <Container className="max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <div className="mt-12 space-y-3">
          {faqs.map((faq) => (
            <Collapsible key={faq.q} className="rounded-xl border bg-card px-5">
              <CollapsibleTrigger className="group flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium">
                {faq.q}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pb-4 text-sm text-muted-foreground">
                {faq.a}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </Container>
    </section>
  );
}
