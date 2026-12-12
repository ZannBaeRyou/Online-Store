import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/ratelimit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const body = await request.json().catch(() => ({}));
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const token = typeof body.token === "string" ? body.token.trim() : "";

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return NextResponse.json(
      { error: "Enter a valid phone number in international format (e.g. +6281234567890)." },
      { status: 400 },
    );
  }

  const ipAllowed = await rateLimit(`otp:ip:${ip}`, 5, 300);
  const phoneAllowed = await rateLimit(`otp:phone:${phone}`, 3, 300);
  if (!ipAllowed || !phoneAllowed) {
    return NextResponse.json(
      { error: "Too many OTP attempts. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase auth is not configured yet (.env.local missing)." },
      { status: 503 },
    );
  }

  if (token) {
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, verified: true });
  }

  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, sent: true });
}
