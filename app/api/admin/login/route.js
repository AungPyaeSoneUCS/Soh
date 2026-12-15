import { NextResponse } from "next/server";
import { createSession, verifyAdminLogin } from "@/lib/db";
import { SESSION_COOKIE, createSignedSessionToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "");
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Email and password are required" }, { status: 400 });
    }

    if (!(await verifyAdminLogin(email, password))) {
      return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    }

    let token = createSignedSessionToken();
    try {
      // optional DB session (works when SQLite/Supabase is available)
      token = (await createSession()) || token;
    } catch {
      // fallback to signed token only
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Login failed. Please try again." }, { status: 500 });
  }
}
