import type { Metadata } from "next";
import { PublicProfileClient } from "./client-page";
import { DEMO_USERNAME } from "@/lib/demo";

export const dynamicParams = false;

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export async function generateStaticParams() {
  return [{ username: "demo" }, { username: "ariacreates" }, { username: DEMO_USERNAME }];
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <PublicProfileClient username={username} />;
}
