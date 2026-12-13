import { CoursesSection } from "./CoursesSection";
import { CtaSection } from "./CtaSection";
import { FaqSection } from "./FaqSection";
import { FeaturesSection } from "./FeaturesSection";
import { HeroSection } from "./HeroSection";
import { HomeFooter } from "./HomeFooter";
import { HomeNav } from "./HomeNav";
import { HowItWorksSection } from "./HowItWorksSection";
import { RolesSection } from "./RolesSection";
import { StatsSection } from "./StatsSection";
import { TestimonialsSection } from "./TestimonialsSection";

export function HomePage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <HomeNav />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <RolesSection />
        <CoursesSection />
        <TestimonialsSection />
        <FaqSection />
        <CtaSection />
      </main>
      <HomeFooter />
    </div>
  );
}
