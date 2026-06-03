import Link from "next/link";
import { Link2 } from "lucide-react";

import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  /** Optional href — when set, the wordmark becomes a link (e.g. back to home). */
  href?: string;
};

/**
 * Snipr brand lockup: an icon tile + wordmark.
 *
 * Single source of the brand across login / home / dashboard. To switch to an
 * image logo later, swap the icon tile below for a Next <Image>; nothing else
 * needs to change.
 */
export function Brand({ className, href }: BrandProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-50 text-neutral-900 shadow-sm">
        <Link2 className="h-4 w-4" strokeWidth={2.5} />
      </span>
      <span className="text-lg font-semibold tracking-tight text-neutral-50">
        Snipr
      </span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex rounded-lg outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-neutral-200"
        aria-label="Snipr home"
      >
        {content}
      </Link>
    );
  }

  return content;
}
