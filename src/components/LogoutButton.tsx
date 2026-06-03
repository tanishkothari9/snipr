"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shared style for the circular top-nav icon buttons (Logout, Dashboard, …)
 * so they stay visually identical. Pair with the shadcn Button `size="icon"`
 * which provides the square 36px footprint.
 */
export const navIconClassName = `
  !rounded-full
  !border !border-neutral-700
  !bg-neutral-900/85
  !text-neutral-200
  !shadow-[0_0_0_1px_rgba(255,255,255,0.04)]
  hover:!bg-neutral-800 hover:!border-neutral-500 hover:!text-neutral-50
  focus-visible:!outline-none
  focus-visible:!ring-2 focus-visible:!ring-neutral-200
  focus-visible:!ring-offset-2 focus-visible:!ring-offset-black
  disabled:!opacity-55 disabled:!cursor-not-allowed
  !transition !duration-150
`;

export default function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    if (isLoading) return;

    setIsLoading(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch {
      // optional: toast
    } finally {
      signOut({ callbackUrl: "/login" });
    }
  }

  return (
    <Button
      type="button"
      size="icon"
      onClick={handleLogout}
      disabled={isLoading}
      aria-busy={isLoading}
      aria-label="Log out"
      title="Log out"
      className={navIconClassName}
    >
      {isLoading ? (
        <span className="h-3.5 w-3.5 rounded-full border-2 border-neutral-500 border-t-transparent animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
    </Button>
  );
}
