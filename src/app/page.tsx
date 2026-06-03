"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userChecked, setUserChecked] = useState(false);
  const [customSlug, setCustomSlug] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/verify");
        if (res.status === 401) router.push("/login");
        else setUserChecked(true);
      } catch {
        // Network error — send the user to login rather than hanging on
        // "Checking session..." forever.
        router.push("/login");
      }
    }
    checkAuth();
  }, [router]);

  async function handleShorten(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    const trimmedSlug = customSlug.trim();
    if (trimmedSlug && !/^[A-Za-z0-9_-]{4,20}$/.test(trimmedSlug)) {
      alert("Slug must be 4–20 chars and only letters, numbers, -, _ allowed");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, slug: trimmedSlug || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to shorten");
      setShortUrl(data.shortUrl);
      setUrl("");
      setCustomSlug("");
      setCopied(false);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!shortUrl) return;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  if (!userChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-neutral-300">
        <p className="text-sm tracking-wide">Checking session…</p>
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8 py-10 text-white">
      {/* top navigation — shared centered glass pill */}
      <TopNav floating active="home" />

      <Card
        className="
          w-full max-w-2xl
          !rounded-3xl
          !border !border-neutral-800/80
          !bg-black/80
          !shadow-[0_24px_80px_rgba(0,0,0,0.9)]
          !backdrop-blur-xl
          !px-0 !py-0
        "
      >
        <CardHeader
          className="
            !px-10 !pt-9 !pb-4
            !space-y-3
            !text-center
          "
        >
          <CardTitle className="!text-2xl sm:!text-3xl !font-semibold !tracking-tight !text-neutral-100">
            Shorten links in seconds
          </CardTitle>
          <CardDescription className="!text-sm !leading-relaxed !text-neutral-400">
            Paste your long link, optionally add a slug, and get a clean short
            URL instantly.
          </CardDescription>
        </CardHeader>

        <CardContent
          className="
            !px-10 !pt-2 !pb-9
            !space-y-6
          "
        >
          {/* FORM */}
          <form onSubmit={handleShorten} className="!space-y-5">
            {/* URL */}
            <div className="!space-y-2.5">
              <label
                htmlFor="long-url"
                className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-400"
              >
                Destination URL
              </label>
              <Input
                id="long-url"
                type="url"
                placeholder="https://example.com/your/really/long/link"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                className="
                  !h-11
                  !rounded-xl
                  !border-neutral-800
                  !bg-neutral-950/85
                  !px-4
                  !text-sm !text-neutral-100
                  placeholder:!text-neutral-500
                  focus-visible:!ring-neutral-200
                "
              />
            </div>

            {/* Slug */}
            <div className="!space-y-2.5">
              <label
                htmlFor="slug"
                className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-400"
              >
                Custom slug (optional)
              </label>
              <Input
                id="slug"
                type="text"
                placeholder="your-custom-slug"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                className="
                  !h-11
                  !rounded-xl
                  !border-neutral-800
                  !bg-neutral-950/85
                  !px-4
                  !text-sm !text-neutral-100
                  placeholder:!text-neutral-500
                  focus-visible:!ring-neutral-200
                "
              />
              <p className="text-[11px] text-neutral-500">
                4–20 characters • letters, numbers, <code>-</code> and{" "}
                <code>_</code> only.
              </p>
            </div>

            {/* Button */}
            <Button
              type="submit"
              disabled={loading}
              className="
                !mt-2
                !w-full !h-11
                !rounded-xl
                !border !border-neutral-700
                !bg-neutral-100
                !px-4
                !text-sm !font-semibold !tracking-tight !text-neutral-950
                !shadow-[0_12px_40px_rgba(0,0,0,0.75)]
                !transition-all !duration-200
                hover:!bg-white hover:!-translate-y-0.5 hover:!shadow-[0_18px_60px_rgba(0,0,0,0.9)]
                disabled:!opacity-60 disabled:hover:!translate-y-0 disabled:hover:!shadow-[0_12px_40px_rgba(0,0,0,0.75)]
              "
            >
              {loading ? "Shortening…" : "Shorten URL"}
            </Button>
          </form>

          {/* RESULT */}
          {shortUrl && (
            <section className="!mt-6 !space-y-3">
              {/* Label + status */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-400">
                  Your short link
                </span>

                <Badge
                  variant="outline"
                  className="
                    !inline-flex !items-center !gap-1.5
                    !rounded-full
                    !border-emerald-400/80
                    !bg-emerald-400/10
                    !px-3 !py-1
                    !text-[10px] !font-semibold !uppercase !tracking-[0.18em]
                    !text-emerald-200
                    !shadow-[0_0_18px_rgba(16,185,129,0.35)]
                  "
                >
                  Active
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </Badge>
              </div>

              {/* URL + copy */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div
                  className="
                    flex-1
                    flex items-center
                    !h-11
                    !rounded-xl
                    border border-neutral-700
                    bg-neutral-950/90
                    !px-4
                    text-sm font-medium
                    text-neutral-50
                    break-all
                  "
                >
                  <span className="truncate">{shortUrl}</span>
                </div>

                <Button
                  type="button"
                  onClick={handleCopy}
                  className="
                    sm:!ml-2
                    !h-11
                    sm:!w-28
                    !rounded-xl
                    !border !border-neutral-700
                    !bg-neutral-100
                    !px-5
                    !text-xs sm:!text-sm
                    !font-semibold !tracking-[0.18em]
                    !text-neutral-950
                    !shadow-[0_10px_30px_rgba(0,0,0,0.75)]
                    !transition-all !duration-150
                    hover:!bg-white hover:!-translate-y-0.5
                    active:!translate-y-0
                  "
                >
                  {copied ? "COPIED" : "COPY"}
                </Button>
              </div>
            </section>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
