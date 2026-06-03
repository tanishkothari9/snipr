import { after, NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { redis } from "@/lib/redis"

export const runtime = "nodejs"

const CACHE_TTL_SECONDS = 86400

export async function GET(req: NextRequest, context: { params: Promise<Record<string, string>> }) {
  const { slug } = await context.params
  if (!slug) {
    return NextResponse.json({ error: "Slug is required" }, { status: 400 })
  }

  // Fast path: serve the redirect from Redis. A Redis outage must not take the
  // redirect down, so fall back to the database instead of throwing.
  let targetUrl: string | null = null
  try {
    targetUrl = (await redis.get(slug)) as string | null
  } catch (err) {
    console.error("Redis get failed, falling back to DB:", err)
  }

  if (!targetUrl) {
    const link = await prisma.link.findUnique({ where: { slug } })
    if (!link) {
      return NextResponse.json({ error: "Slug not found" }, { status: 404 })
    }
    targetUrl = link.longUrl
    try {
      await redis.set(slug, link.longUrl, { ex: CACHE_TTL_SECONDS })
    } catch (err) {
      console.error("Redis set failed:", err)
    }
  }

  // Only ever redirect to http(s) destinations.
  if (!/^https?:\/\//i.test(targetUrl)) {
    return NextResponse.json({ error: "Invalid destination URL" }, { status: 400 })
  }

  // Log the click after the response is sent. `after` is awaited by the
  // platform, so unlike a fire-and-forget fetch it is not dropped when the
  // function returns.
  const referrer = req.headers.get("referer")
  const ua = req.headers.get("user-agent")
  const ip = req.headers.get("x-forwarded-for")
  after(async () => {
    try {
      const link = await prisma.link.findUnique({ where: { slug }, select: { id: true } })
      if (link) {
        await prisma.click.create({
          data: { linkId: link.id, referrer, ua, ip },
        })
      }
    } catch (err) {
      console.error("Click logging failed:", err)
    }
  })

  return NextResponse.redirect(targetUrl, 302)
}
