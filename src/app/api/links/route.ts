import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const links = await prisma.link.findMany({
      where: { userId: user.id },
      include: { _count: { select: { click: true } } },
      orderBy: { createdAt: "desc" },
    });

    const formatted = links.map((link) => ({
      id: link.id,
      slug: `${process.env.BASE_URL}/${link.slug}`,
      longUrl: link.longUrl,
      createdAt: link.createdAt.toISOString(),
      clickCount: link._count.click,
    }));

    return NextResponse.json({ links: formatted });
  } catch (error) {
    console.error("Error fetching links:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
