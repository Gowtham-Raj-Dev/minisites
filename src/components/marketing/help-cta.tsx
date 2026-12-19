import Link from "next/link";
import { ArrowRight, Globe, Link2, MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { cn } from "@/lib/utils";

/** "Need help? We'll build it for you": a quiet band that points people who are stuck to /help. */
export function HelpCta({ className, wide }: { className?: string; /** Match pages whose sections use lg:max-w-7xl. */ wide?: boolean }) {
  return (
    <section aria-labelledby="help-cta-title" className={cn("py-10 sm:py-14", className)}>
      <Container className={cn(wide && "lg:max-w-7xl")}>
        <div className="reveal flex flex-col gap-6 rounded-3xl border border-primary/25 bg-primary/[0.06] p-6 sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="flex min-w-0 items-start gap-4">
            <span className="brand-gradient hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md shadow-primary/25 sm:flex">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="help-cta-title" className="font-display text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                Need help? We&apos;ll build it for you
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Stuck or short on time? Tell us about your business and we&apos;ll create your MiniSites website or Link in Bio page
                for you. We reply on WhatsApp or email.
              </p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-primary">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" /> Website
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Link2 className="h-3.5 w-3.5" /> Link in Bio page
                </span>
              </p>
            </div>
          </div>
          <Link href="/help" className={cn(buttonVariants({ size: "lg" }), "w-full shrink-0 md:w-auto")}>
            Ask us to build it <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
