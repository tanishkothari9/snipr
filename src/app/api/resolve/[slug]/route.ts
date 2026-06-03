import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
    const { slug } = await context.params
    const link = await prisma.link.findUnique({
        where: { slug },
    })
    if (!link) {
        return NextResponse.json({ error: "Slug not found" }, { status: 404 })
    }
    try {
        await redis.set(slug, link.longUrl, { ex: 86400 })
    } catch (err) {
        console.error("Redis set failed:", err)
    }

    return NextResponse.redirect(link.longUrl, 302)
}


