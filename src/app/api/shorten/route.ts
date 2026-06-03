import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { createLinkWithCustomSlug, createLinkWithGeneratedSlug } from "@/lib/shortener";

export async function POST(request: Request) {
  try {
    const { url, slug: rawSlug } = (await request.json()) as {
      url?: string;
      slug?: string;
    }
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = 'http://' + normalizedUrl;
    }
    try {
      new URL(normalizedUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const authUser = await getCurrentUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let userId: string | null = authUser.id;

    if (!userId && authUser.email) {
      const dbUser = await prisma.user.findUnique({
        where: { email: authUser.email },
        select: { id: true },
      });

      if (!dbUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      userId = dbUser.id;
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const trimmedSlug = rawSlug?.trim();

    if (trimmedSlug) {
      if (trimmedSlug.length < 4 || trimmedSlug.length > 20) {
        return NextResponse.json(
          { error: "Custom slug must be between 4 and 20 characters." },
          { status: 400 }
        );
      }
      if (!/^[A-Za-z0-9_-]+$/.test(trimmedSlug)) {
        return NextResponse.json(
          {
            error: "Slug can only contain letters, numbers, '-' and '_'.",
          },
          { status: 400 }
        );
      }

      const finalSlug = trimmedSlug.toLowerCase();

      try {
        const link = await createLinkWithCustomSlug({
          normalizedUrl,
          userId,
          customSlug: finalSlug,
        });

        return NextResponse.json({
          success: true,
          shortUrl: `${process.env.BASE_URL}/${link.slug}`,
          longUrl: link.longUrl,
          slug: link.slug,
        });
      } catch (e: any) {
        if (
          e instanceof Prisma.PrismaClientKnownRequestError &&
          e.code === "P2002"
        ) {
          return NextResponse.json(
            { error: "Slug already taken, please choose another" },
            { status: 409 }
          );
        }

        console.error("Shorten error (custom slug):", e);
        return NextResponse.json(
          { error: "Internal server error" },
          { status: 500 }
        );
      }
    }
    const link = await createLinkWithGeneratedSlug({
      normalizedUrl,
      userId,
    });
    return NextResponse.json({
      success: true,
      shortUrl: `${process.env.BASE_URL}/${link.slug}`,
      longUrl: link.longUrl,
      slug: link.slug,
    });
  } catch (error) {
    console.error("Shorten error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
