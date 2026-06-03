import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/jwt";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest){
    const {pathname} = req.nextUrl;

    if (pathname.startsWith("/api/login") ||
      pathname.startsWith("/api/signup") ||
      pathname.startsWith("/api/verify") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/api/auth")  ||
      pathname === "/") {
    return NextResponse.next();
    }
    const token = req.cookies.get("token")?.value;
    if(token && verifyToken(token)){
      return NextResponse.next();
    }

    const nextAuthToken = await getToken({req, secret : process.env.NEXTAUTH_SECRET});
    if(nextAuthToken){
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL('/login', req.url));    
}
export const config = {
  matcher: ["/dashboard/:path*", "/shorten/:path*", "/api/shorten", "/api/links"],
};
