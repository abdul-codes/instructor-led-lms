import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Container } from "./Container";
import { EnrollButton } from "./EnrollDialog";

export function CtaSection() {
  return (
    <section className="py-20 lg:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-6 py-14 text-center sm:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
          />
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Ready for your next cohort?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Sign in to pick up where you left off, or ask your administrator to
            enroll you in a class.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <EnrollButton size="lg" className="h-11 px-5 text-base">
              Enroll now
              <ArrowRight />
            </EnrollButton>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5 text-base"
              render={<Link to="/login" />}
            >
              Sign in
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
