import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma"; // Import your Prisma client instance

const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY);

/**
 * Login attempts per IP. Each attempt costs a database lookup and a bcrypt
 * comparison, so a password-guessing bot is turned away before either. Kept
 * in memory, so it is per server instance: a brake on bots, not a guarantee.
 * Other methods than POST get Next's automatic 405 without running any code.
 */
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, { count: number; resetAt: number }>();

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Counts this attempt; true once the IP is over the limit for the window. */
function overLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    // Bounded, so a flood of distinct addresses cannot grow it forever.
    if (attempts.size >= 10_000) attempts.clear();
    attempts.set(ip, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  if (overLimit(ip)) {
    return NextResponse.json(
      { message: "Too many login attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(ATTEMPT_WINDOW_MS / 1000) } }
    );
  }

  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { message: "Username and password are required" },
        { status: 400 }
      );
    }

    // 1. Find the user in the database
    const user = await prisma.user.findUnique({
      where: {
        username: username,
      },
    });

    // 2. If no user is found, return the same generic error
    //    This prevents attackers from guessing which usernames exist.
    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // 3. Compare the provided password with the stored hash
    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);

    // 4. If the password matches, create the session token
    if (isPasswordCorrect) {
      const token = await new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("2h") // Token expires in 2 hours
        .setSubject(user.username) // Use username from the database
        .sign(secret);

      attempts.delete(ip);
      (await cookies()).set("session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 2, // 2 hours
        path: "/",
      });

      return NextResponse.json({ message: "Login successful" });
    }

    // If password does not match, return the same generic error
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "An internal server error occurred" },
      { status: 500 }
    );
  }
}
