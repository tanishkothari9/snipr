import { prisma } from "@/lib/prisma" 
import { NextResponse } from "next/server";
import { signToken } from "@/lib/jwt";
import bcrypt from "bcrypt";
import { TokenPayload } from "@/lib/jwt";

export async function POST(req: Request){
    try{
        const {email, password} = await req.json();
        if(!email || !password){
            return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
        }
        const user = await prisma.user.findUnique({
            where : {email}
        });
        if(!user || !user.password){
            // No user, or an OAuth-only account with no password set.
            return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
        }
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }   
        
        const token = signToken({id : user.id, email: user.email } as TokenPayload)
        const res = NextResponse.json({ success: true, user: { id: user.id, email: user.email } });
        res.cookies.set("token", token, {
        httpOnly: true,
         secure: process.env.NODE_ENV === "production",
         sameSite: "lax",
         path: "/",
        maxAge: 60 * 60,
        });
        return res

    }catch(error){
         console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}