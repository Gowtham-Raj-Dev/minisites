import { Check } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";

const PROMISES = ["8 Modular Blocks", "Desktop & Mobile Layouts", "₹0 Free Forever"];

export function Cta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-primary/25 bg-primary px-6 py-14 text-center text-white shadow-xl sm:px-16 sm:py-20">
          <h2 className="font-display mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.08]">
            Launch your small website at minisites.codelove.in
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/85 sm:text-lg">
            Claim your address, combine story blocks, products and galleries, and publish today for free.
          </p>
          <ClaimForm
            id="cta-username"
            onGradient
            className="mx-auto mt-8 max-w-lg text-foreground"
          />
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/90">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-1.5">
                <Check className="h-4 w-4" />
                {promise}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
