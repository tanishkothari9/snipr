import { prisma } from "@/lib/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest){
    const body = await req.json()
    const { slug, referrer, ua, ip } = body
    const link = await prisma.link.findUnique({where : {slug}})
    if(!link){
        return NextResponse.json({
            error: "Slug not found"
        }, {status : 404})
    }
    await prisma.click.create({
        data: {
            linkId: link.id,
            referrer,
            ua,
            ip,
        },
    })
    return NextResponse.json({success: true})
}