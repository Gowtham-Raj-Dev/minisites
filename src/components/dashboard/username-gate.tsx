"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppData } from "@/hooks/use-app-data";

/** A website needs an address before anything else: until one is saved, the dashboard opens Site Identity. */
export function UsernameGate({ children }: { children: React.ReactNode }) {
  const { data, ready } = useAppData();
  const pathname = usePathname();
  const router = useRouter();
  const missing = ready && Boolean(data) && !data?.profile.username;
  const elsewhere = !pathname.startsWith("/dashboard/profile");

  useEffect(() => {
    if (missing && elsewhere) router.replace("/dashboard/profile");
  }, [missing, elsewhere, router]);

  return missing && elsewhere ? <div className="h-96 rounded-2xl skeleton" /> : <>{children}</>;
}
