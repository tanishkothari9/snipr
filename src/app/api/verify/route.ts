import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser(req);
    if(!user){
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({success: true, user});
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


