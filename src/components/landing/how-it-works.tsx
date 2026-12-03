import { ListPlus, Share2, UserPlus, type LucideIcon } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { HOW_IT_WORKS } from "@/lib/constants";

const ICONS: Record<string, LucideIcon> = { UserPlus, ListPlus, Share2 };

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="From Idea to Live URL"
          title="Publish your small website in 3 quick steps"
          subtitle="Zero hosting setup, zero coding headaches. Build visually in the studio dashboard and launch straight to minisites.codelove.in/yourname."
        />
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {HOW_IT_WORKS.map((step) => {
            const StepIcon = ICONS[step.icon];
            return (
              <li
                key={step.step}
                className="reveal lift-card flex flex-col justify-between rounded-3xl border border-border bg-card p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="brand-gradient flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md shadow-primary/25">
                      <StepIcon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-2xl font-bold text-muted-foreground/35">
                      0{step.step}
                    </span>
                  </div>
                  <h3 className="font-display mt-6 text-xl font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
                <div className="mt-6 h-1 w-12 rounded-full bg-primary/25" />
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
