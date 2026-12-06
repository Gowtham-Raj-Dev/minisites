"use client";

import { WebsiteBuilder } from "@/components/builder/website-builder";
import { useAppData } from "@/hooks/use-app-data";

export default function BuilderPage() {
  const { data, ready, update } = useAppData();
  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;
  return <WebsiteBuilder data={data} update={update} />;
}
