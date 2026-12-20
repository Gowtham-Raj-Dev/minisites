import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { DesignShots } from "@/components/designs/device-pair";
import { LiveDevices } from "@/components/designs/live-devices";
import { SectionTemplateLive } from "@/components/designs/section-template-live";
import { TemplateGuideBlock, designText } from "@/components/designs/template-guide";
import { TEMPLATE_GUIDES } from "@/lib/template-guides";
import { DESIGNS, designPage, getDesign } from "@/lib/designs";
import { sampleData } from "@/lib/site-samples";
import { TEMPLATE_CATEGORIES, THEMES, type SiteTemplate } from "@/lib/themes";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return [...DESIGNS.map((d) => ({ id: d.id })), ...THEMES.map((t) => ({ id: t.id }))];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const design = getDesign(id);
  const theme = design ? undefined : THEMES.find((t) => t.id === id);
  if (theme) {
    const kind = TEMPLATE_CATEGORIES.find((c) => c.id === theme.category)?.label ?? "Website";
    return pageMetadata({
      title: `${theme.name}: Free ${kind} Website Template`,
      description: `${theme.description} A free website template for ${TEMPLATE_GUIDES[theme.category].noun}, with real photos, phone + desktop preview and a guide to each section.`,
      path: `/templates/${theme.id}`,
    });
  }
  if (!design) return { title: "Template not found" };
  return pageMetadata({
    title: `${design.name}: ${design.kind} Website Template`,
    description: `${design.description} Free to use on MiniSites, every word editable.`,
    path: `/templates/${design.id}`,
  });
}

export default async function DesignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const design = getDesign(id);
  if (!design) {
    const theme = THEMES.find((t) => t.id === id);
    if (!theme) notFound();
    return <SectionTemplatePage theme={theme} />;
  }

  const same = DESIGNS.filter((d) => d.id !== design.id && d.category === design.category);
  const others = DESIGNS.filter((d) => d.id !== design.id && d.category !== design.category);
  const start = others.findIndex((d) => DESIGNS.indexOf(d) > DESIGNS.indexOf(design));
  const more = [...same, ...others.slice(Math.max(start, 0)), ...others.slice(0, Math.max(start, 0))].slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(design.name, `/templates/${design.id}`, { name: "Templates", path: "/templates" })) }}
      />
      <Container className="max-w-7xl py-8 sm:py-12">
        <Link href="/templates" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All templates
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{design.name}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{design.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={designPage(design.id)} target="_blank" rel="noopener" className={buttonVariants({ variant: "outline" })}>
              Full screen <ExternalLink className="h-4 w-4" />
            </a>
            <Link href={`/dashboard/themes?design=${design.id}`} className={buttonVariants({})}>
              Use this design
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-3xl bg-muted p-4 sm:p-8 lg:p-10">
          <LiveDevices src={designPage(design.id)} name={design.name} />
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">What is inside</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {design.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 self-start text-[15px]">
            <dt className="text-muted-foreground">Made for</dt>
            <dd>{design.kind}</dd>
            <dt className="text-muted-foreground">Font</dt>
            <dd>{design.fonts}</dd>
            <dt className="text-muted-foreground">Colours</dt>
            <dd className="flex gap-1.5">
              {design.colors.map((c) => (
                <span key={c} title={c} className="h-6 w-10 rounded-md border border-border" style={{ background: c }} />
              ))}
            </dd>
            <dt className="text-muted-foreground">To change it</dt>
            <dd>Edit the words, photos and colours in the MiniSites code studio.</dd>
          </dl>
        </div>

        <TemplateGuideBlock name={design.name} category={design.category} kind={design.kind} design={designText(design.id)} />

        <h2 className="font-display mt-16 text-2xl font-bold tracking-tight">More templates</h2>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {more.map((d) => (
            <li key={d.id}>
              <Link href={`/templates/${d.id}`} className="group block rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/50">
                <div className="rounded-xl bg-muted p-[4%]">
                  <DesignShots design={d} />
                </div>
                <p className="mt-3 font-semibold">{d.name}</p>
                <p className="text-sm text-muted-foreground">{d.kind}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

function SectionTemplatePage({ theme }: { theme: SiteTemplate }) {
  const sample = sampleData(theme.category, theme.id);
  const kind = TEMPLATE_CATEGORIES.find((c) => c.id === theme.category)?.label ?? "Website";
  const more = THEMES.filter((t) => t.id !== theme.id && t.category === theme.category).slice(0, 6);
  const sections = (sample.sections ?? []).map((s) => s.title);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(theme.name, `/templates/${theme.id}`, { name: "Templates", path: "/templates" })) }}
      />
      <Container className="max-w-7xl py-8 sm:py-12">
        <Link href="/templates#sections" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All templates
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Section template · {kind}</p>
            <h1 className="font-display mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{theme.name}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{theme.description}</p>
          </div>
          <Link href={`/dashboard/themes?template=${theme.id}`} className={buttonVariants({})}>
            Use this template
          </Link>
        </div>

        <div className="mt-8 rounded-3xl bg-muted p-4 sm:p-8 lg:p-10">
          <SectionTemplateLive template={theme} />
          <p className="mt-4 text-center text-sm text-muted-foreground">Scroll inside the screens to see every section. Sample business: {sample.profile.displayName}.</p>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">Sections in this sample</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Hero", ...sections.slice(1)].map((s, i) => (
                <li key={`${s}-${i}`} className="flex gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> {s}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">Add, remove or reorder sections in the website builder. Switching to another section template keeps your content.</p>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 self-start text-[15px]">
            <dt className="text-muted-foreground">Look</dt>
            <dd>{theme.tag}</dd>
            <dt className="text-muted-foreground">Colours</dt>
            <dd className="flex gap-1.5">
              {[theme.colors.bg, theme.colors.accent, theme.colors.text].map((c) => (
                <span key={c} title={c} className="h-6 w-10 rounded-md border border-border" style={{ background: c }} />
              ))}
            </dd>
            <dt className="text-muted-foreground">Photos</dt>
            <dd>Use ours to start, then upload your own (20 per account).</dd>
          </dl>
        </div>

        <TemplateGuideBlock name={theme.name} category={theme.category} kind={`${kind} (${theme.tag.toLowerCase()})`} sample={sample} />

        {more.length > 0 && (
          <>
            <h2 className="font-display mt-16 text-2xl font-bold tracking-tight">More {kind.toLowerCase()} templates</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {more.map((t) => (
                <li key={t.id}>
                  <Link href={`/templates/${t.id}`} className={buttonVariants({ variant: "outline" })}>
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Container>
    </>
  );
}