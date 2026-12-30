import type { Metadata } from "next";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/marketing/prose";
import ContactPanel from "@/components/marketing/contact-panel";
import { BRAND, CONTACT_EMAIL } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with the MiniSites by CodeLove team. Questions, site ideas and feature feedback are always welcome.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Get in touch"
        subtitle="We read every message. Tell us what's working, what isn't, or what you'd love to see next."
      />
      <Container className="py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            <InfoCard
              icon={<Mail className="h-5 w-5" />}
              title="Email us"
              value={CONTACT_EMAIL}
              href={`mailto:${CONTACT_EMAIL}`}
            />
            <InfoCard
              icon={<MessageSquare className="h-5 w-5" />}
              title="WhatsApp"
              value="Chat with us"
              href="https://wa.me/916369494396"
            />
            <InfoCard
              icon={<MapPin className="h-5 w-5" />}
              title="Made by"
              value={`${BRAND.developedBy} · Founder ${BRAND.founder}`}
            />
          </div>

          <Card className="p-6 sm:p-8">
            <ContactPanel
              site="minisites.codelove.in"
              email={CONTACT_EMAIL}
              accent="var(--primary)"
              accentInk="#ffffff"
              ways={false}
              bugHint="What happened? Add your page link, device and browser."
            />
          </Card>
        </div>
      </Container>
    </>
  );
}

function InfoCard({
  icon,
  title,
  value,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  href?: string;
}) {
  return (
    <Card className="flex items-start gap-3 p-5">
      <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        {href ? (
          <a href={href} className="break-all text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            {value}
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">{value}</p>
        )}
      </div>
    </Card>
  );
}
