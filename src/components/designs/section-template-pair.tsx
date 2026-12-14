"use client";

import { DevicePair } from "./device-pair";
import { TemplateThumb } from "@/components/site/template-thumb";
import type { SiteTemplate } from "@/lib/themes";
import type { AppData } from "@/lib/types";

/** A section template drawn live in a browser window and a phone. */
export function SectionTemplatePair({ template, data, className }: { template: SiteTemplate; data: AppData; className?: string }) {
  const bg = template.colors.bg;
  return (
    <DevicePair
      className={className}
      desktop={<TemplateThumb data={data} templateId={template.id} className="absolute inset-0" background={bg} />}
      phone={<TemplateThumb data={data} templateId={template.id} virtualWidth={390} className="absolute inset-0" background={bg} />}
    />
  );
}
