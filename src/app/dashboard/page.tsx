"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Link2,
  MousePointerClick,
  TrendingUp,
  BarChart2,
  Search,
  Plus,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";

interface Link {
  id: string;
  slug: string;
  longUrl: string;
  createdAt: string;
  clickCount: number;
}

export default function DashboardPage() {
  const router = useRouter();

  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  async function fetchLinks() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/links");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch links");
      setLinks(data.links || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch links");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLinks();
  }, []);

  function getShortUrl(link: Link) {
    if (link.slug?.startsWith("http://") || link.slug?.startsWith("https://")) {
      return link.slug;
    }
    if (!origin) return link.slug;
    return `${origin}/${link.slug}`;
  }

  function getSlugLabel(link: Link) {
    if (link.slug?.startsWith("http://") || link.slug?.startsWith("https://")) {
      try {
        const url = new URL(link.slug);
        return url.pathname.replace(/^\//, "") || url.hostname;
      } catch {
        return link.slug;
      }
    }
    return link.slug;
  }

  function formatDate(dateString: string) {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  async function handleCopy(shortUrl: string, id: string) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1500);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  const totalClicks = useMemo(
    () => links.reduce((sum, link) => sum + (link.clickCount || 0), 0),
    [links]
  );

  const avgClicks = useMemo(
    () => (links.length ? Math.round(totalClicks / links.length) : 0),
    [links.length, totalClicks]
  );

  const topLink = useMemo(() => {
    if (!links.length) return null;
    return links.reduce((best, link) =>
      link.clickCount > best.clickCount ? link : best
    );
  }, [links]);

  const filteredLinks = useMemo(() => {
    if (!search.trim()) return links;
    const q = search.toLowerCase();
    return links.filter(
      (link) =>
        link.longUrl.toLowerCase().includes(q) ||
        getSlugLabel(link).toLowerCase().includes(q)
    );
  }, [links, search]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-white">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
      </div>
    );
  }

  const stats = [
    { label: "Total Links", value: links.length, Icon: Link2 },
    { label: "Total Clicks", value: totalClicks, Icon: MousePointerClick },
    { label: "Avg Clicks / Link", value: avgClicks, Icon: TrendingUp },
    {
      label: "Top Link",
      value: topLink ? `/${getSlugLabel(topLink)}` : "—",
      sub: topLink ? `${topLink.clickCount} clicks` : undefined,
      Icon: BarChart2,
    },
  ];

  return (
    <div className="relative !min-h-screen !w-full !pb-16 text-white">
      <TopNav active="dashboard" />
      <div className="!mx-auto w-full max-w-7xl !mt-8 !px-4 sm:!px-6 lg:!px-10">
        {/* PAGE HEADER */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Dashboard
            </h1>
            <p className="text-sm text-neutral-400">
              Manage and track your short links.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => router.push("/")}
            className="
              shrink-0
              !h-11 !rounded-full
              !bg-white !px-6
              text-xs font-semibold tracking-[0.18em] text-neutral-950
              shadow-[0_10px_30px_rgba(0,0,0,0.5)]
              transition-all hover:!bg-neutral-100 hover:!-translate-y-0.5
            "
          >
            <Plus className="!mr-2 h-4 w-4" />
            NEW LINK
          </Button>
        </section>

        {/* STAT CARDS */}
        <section className="grid grid-cols-2 gap-4 !mt-8 lg:grid-cols-4">
          {stats.map(({ label, value, sub, Icon }) => (
            <div
              key={label}
              className="
                flex flex-col gap-3
                rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl
                !p-5
              "
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-neutral-500">
                  {label}
                </span>
                <Icon className="h-4 w-4 text-neutral-500" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="truncate text-2xl font-semibold text-white">
                  {value}
                </span>
                {sub && (
                  <span className="text-[11px] text-neutral-500">{sub}</span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* SEARCH ROW */}
        <section className="flex items-center gap-4 !mt-8">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              className="
                !h-11 !w-full !rounded-full
                !border-white/10 !bg-white/[0.03] backdrop-blur-xl
                !pl-11 !pr-4
                text-sm text-white
                placeholder:text-neutral-600
                focus-visible:!ring-1 focus-visible:!ring-white focus-visible:!ring-offset-0
              "
              placeholder="Search by slug or destination…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="shrink-0 text-xs text-neutral-500">
            {filteredLinks.length}{" "}
            {filteredLinks.length === 1 ? "link" : "links"}
          </span>
        </section>

        {/* ERROR STATE */}
        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 !mt-6 rounded-2xl border border-red-500/30 bg-red-500/5 !px-6 !py-12 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <Button
              type="button"
              onClick={fetchLinks}
              className="!h-9 !rounded-full !border !border-white/15 !bg-white/5 !px-5 text-xs font-medium text-neutral-200 hover:!bg-white/10"
            >
              Retry
            </Button>
          </div>
        ) : filteredLinks.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center gap-3 !mt-6 rounded-2xl border border-dashed border-white/10 !px-6 !py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
              <Link2 className="h-5 w-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-neutral-200">
              {search ? "No links match your search" : "No links yet"}
            </p>
            <p className="max-w-xs text-xs text-neutral-500">
              {search
                ? "Try a different slug or destination."
                : "Create your first short link to see it here."}
            </p>
            {!search && (
              <Button
                type="button"
                onClick={() => router.push("/")}
                className="!mt-1 !h-9 !rounded-full !bg-white !px-5 text-xs font-semibold tracking-[0.16em] text-neutral-950 hover:!bg-neutral-100"
              >
                <Plus className="!mr-2 h-3.5 w-3.5" />
                NEW LINK
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <section className="!mt-6 hidden overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/30 backdrop-blur-xl md:block">
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                    <th className="!px-5 !py-3 font-medium">Short link</th>
                    <th className="!px-5 !py-3 font-medium">Destination</th>
                    <th className="w-24 !px-5 !py-3 font-medium">Clicks</th>
                    <th className="w-36 !px-5 !py-3 font-medium">Created</th>
                    <th className="w-28 !px-5 !py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLinks.map((link) => {
                    const shortUrl = getShortUrl(link);
                    const slugLabel = getSlugLabel(link);
                    const copied = copiedId === link.id;
                    return (
                      <tr
                        key={link.id}
                        className="border-t border-white/5 transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="!px-5 !py-3.5">
                          <span className="truncate text-sm font-semibold text-white">
                            /{slugLabel}
                          </span>
                        </td>
                        <td className="!px-5 !py-3.5">
                          <a
                            href={link.longUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate text-xs text-neutral-400 underline-offset-2 hover:text-neutral-200 hover:underline"
                          >
                            {link.longUrl}
                          </a>
                        </td>
                        <td className="!px-5 !py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300">
                            <BarChart2 className="h-3.5 w-3.5 text-neutral-500" />
                            {link.clickCount}
                          </span>
                        </td>
                        <td className="!px-5 !py-3.5">
                          <span className="text-xs text-neutral-500">
                            {formatDate(link.createdAt)}
                          </span>
                        </td>
                        <td className="!px-5 !py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleCopy(shortUrl, link.id)}
                              title="Copy short link"
                              aria-label="Copy short link"
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
                            >
                              {copied ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <a
                              href={shortUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Open short link"
                              aria-label="Open short link"
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            {/* MOBILE CARDS */}
            <section className="flex flex-col gap-4 !mt-6 md:hidden">
              {filteredLinks.map((link) => {
                const shortUrl = getShortUrl(link);
                const slugLabel = getSlugLabel(link);
                const copied = copiedId === link.id;
                return (
                  <div
                    key={link.id}
                    className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl !p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          /{slugLabel}
                        </span>
                        <span className="rounded-full border border-white/10 !px-2 !py-0.5 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                          {formatDate(link.createdAt)}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-400">
                        <BarChart2 className="h-3.5 w-3.5" />
                        {link.clickCount}
                      </span>
                    </div>

                    <a
                      href={link.longUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate text-xs text-neutral-400 underline-offset-2 hover:text-neutral-200 hover:underline"
                    >
                      {link.longUrl}
                    </a>

                    <div className="flex items-center justify-between gap-3">
                      <span className="max-w-[60%] truncate text-xs text-neutral-500">
                        {shortUrl}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(shortUrl, link.id)}
                          title="Copy short link"
                          aria-label="Copy short link"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <a
                          href={shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open short link"
                          aria-label="Open short link"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-neutral-400 transition-colors hover:border-white/25 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
