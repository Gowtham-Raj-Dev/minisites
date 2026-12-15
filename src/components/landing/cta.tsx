import { Check } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";
import { photo } from "@/lib/photos";

const PROMISES = ["20 ready sections", "61 templates with real photos", "₹0 free forever"];

export function Cta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-primary/25 bg-primary px-6 py-14 text-center text-white shadow-xl sm:px-16 sm:py-20">
          <div aria-hidden className="absolute inset-0 -z-20 grid grid-cols-3 sm:grid-cols-5">
            {["cafe-room", "saree-red", "salon-dryer", "house-white", "wedding-bouquet"].map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={img} src={photo(img)} alt="" loading="lazy" className={`h-full w-full object-cover ${i > 2 ? "hidden sm:block" : ""}`} />
            ))}
          </div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/90 via-primary/80 to-black/70" />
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
