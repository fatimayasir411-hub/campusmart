// Proxy (called middleware before Next.js 16): runs before protected pages.
// No login cookie -> redirect to /login?next=<page>. Roles are checked again on the server in each layout.
import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  try {
    if (!token) throw new Error("no token");
    await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET));
    return NextResponse.next();
  } catch {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
}

export const config = { matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*", "/checkout/:path*"] };
