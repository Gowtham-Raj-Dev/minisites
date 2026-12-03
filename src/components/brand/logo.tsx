import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/constants";

interface LogoProps {
  className?: string;
  withText?: boolean;
  href?: string | null;
}

export function Logo({ className, withText = true, href = "/" }: LogoProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
        <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
          <rect x="13" y="15" width="38" height="34" rx="7" stroke="currentColor" strokeWidth="4.5" />
          <path d="M13 26h38" stroke="currentColor" strokeWidth="4" />
          <rect x="20.5" y="32" width="10.5" height="10.5" rx="2.5" fill="currentColor" />
          <path d="M35.5 34h8.5M35.5 40.5h6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      {withText && (
        <span className="font-display text-lg font-bold tracking-tight">
          Mini<span className="text-primary">Sites</span>
        </span>
      )}
    </span>
  );

  if (href === null) return inner;
  return (
    <Link href={href} aria-label={BRAND.name}>
      {inner}
    </Link>
  );
}
