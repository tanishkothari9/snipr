
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, context :{params : Promise<Record<string,string>>}) {
  const params = await context.params
  const slug = params.slug
  if (!slug) {
    return NextResponse.json({ error: 'Slug is required' }, { status: 400 })
  }

  try {
    const link = await prisma.link.findUnique({
      where: { slug },
      include: {
        click: {
          orderBy: {
            timestamp: 'desc',
          },
        },
      },
    })

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 })
    }

    const totalClicks = link.click.length

    const recentClicks = link.click.map((click) => ({
      referrer: click.referrer,
      userAgent: click.ua,
      ip: click.ip,
      timestamp: click.timestamp,
    }))

    return NextResponse.json({
      slug: link.slug,
      longUrl: link.longUrl,
      totalClicks,
      recentClicks,
    })
  } catch (err) {
    console.error('Error fetching stats:', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
