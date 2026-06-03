// lib/getCurrentUser.ts
import { verifyToken } from "@/lib/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type AuthUser = {
  id: string | null;
  email: string | null;
  source: "jwt" | "nextauth";
};

export async function getCurrentUser(req: Request): Promise<AuthUser | null> {
  const cookieHeader = req.headers.get("cookie");
  const token = cookieHeader
    ?.split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

  if (token) {
    const decoded = verifyToken(token) as { id?: string; email?: string } | null;
    if (decoded?.id || decoded?.email) {
      return {
        id: decoded.id ?? null,
        email: decoded.email ?? null,
        source: "jwt",
      };
    }
  }

  const session = await getServerSession(authOptions);

  if (session?.user) {
    return {
      id: (session.user as any).id ?? null,
      email: session.user.email ?? null,
      source: "nextauth",
    };
  }

  return null;
}
