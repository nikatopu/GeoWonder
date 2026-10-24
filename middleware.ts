// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY);

/** API reads the public site itself makes. Everything else under /api is admin-only. */
const PUBLIC_API_GETS = ["/api/tours/public", "/api/gallery", "/api/settings/public"];

async function hasValidSession(req: NextRequest): Promise<boolean> {
  const session = req.cookies.get("session")?.value;
  if (!session) return false;
  try {
    await jwtVerify(session, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    const isPublicRead =
      (req.method === "GET" || req.method === "HEAD") &&
      PUBLIC_API_GETS.includes(pathname);

    if (pathname === "/api/auth/login" || isPublicRead) {
      return NextResponse.next();
    }

    // API callers get a 401 rather than a redirect to an HTML login page.
    return (await hasValidSession(req))
      ? NextResponse.next()
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Admin pages: redirect to login without a valid session.
  return (await hasValidSession(req))
    ? NextResponse.next()
    : NextResponse.redirect(new URL("/login", req.url));
}

// Specify which paths the middleware should apply to
export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
