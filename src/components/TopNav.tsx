"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

import { cn } from "@/lib/utils";
import { Brand } from "@/components/Brand";
import LogoutButton, { navIconClassName } from "@/components/LogoutButton";
import { Button } from "@/components/ui/button";

type TopNavProps = {
  /** Which page is active — its own nav link is hidden. */
  active?: "home" | "dashboard";
  /** Float over content (absolute) for centered hero pages; otherwise sits in flow. */
  floating?: boolean;
};

/**
 * Shared centered glass-pill top navigation, used across home and dashboard so
 * the nav looks identical everywhere. `floating` overlays it (home hero);
 * otherwise it sits in normal flow (dashboard).
 */
export function TopNav({ active, floating = false }: TopNavProps) {
  return (
    <header
      className={cn(
        "z-30 flex justify-center !px-4 !pt-5 sm:!pt-6",
        floating ? "absolute inset-x-0 top-0" : "relative"
      )}
    >
      <nav className="flex items-center gap-3 !rounded-full border border-white/10 bg-white/[0.06] !px-4 !py-2.5 shadow-[0_8px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <Brand href="/" />
        <span aria-hidden className="h-6 w-px bg-white/10" />
        <div className="flex items-center gap-2.5">
          {active !== "dashboard" && (
            <Button asChild size="icon" className={navIconClassName}>
              <Link href="/dashboard" aria-label="Dashboard" title="Dashboard">
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            </Button>
          )}
          <LogoutButton />
        </div>
      </nav>
    </header>
  );
}
