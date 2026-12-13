import { Globe, GraduationCap, Mail, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Container } from "./Container";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how" },
      { label: "Courses", href: "#courses" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "For admins", href: "#roles" },
      { label: "For instructors", href: "#roles" },
      { label: "For students", href: "#roles" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: "mailto:hello@lectern.app" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
    ],
  },
];

const socials = [
  { label: "Website", Icon: Globe },
  { label: "Community", Icon: MessageCircle },
  { label: "Email", Icon: Mail },
];

export function HomeFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="size-4" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight">
              Lectern
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            The instructor-led learning platform for cohorts, centers, and
            classrooms.
          </p>
          <div className="mt-5 flex items-center gap-1">
            {socials.map(({ label, Icon }) => (
              <Button
                key={label}
                variant="ghost"
                size="icon-sm"
                aria-label={label}
                render={<a href="#" />}
              >
                <Icon />
              </Button>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-medium">{column.title}</h3>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <Container className="flex flex-col items-center justify-between gap-3 border-t border-border/60 py-6 sm:flex-row">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Lectern. All rights reserved.
        </p>
        <p className="text-xs text-muted-foreground">
          Built for instructor-led learning.
        </p>
      </Container>
    </footer>
  );
}
