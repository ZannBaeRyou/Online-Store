import { NextResponse, type NextRequest } from "next/server";
import { isValidE164Phone, normalizeIndoPhone } from "@/lib/phone";
import { rateLimit } from "@/lib/ratelimit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const body = await request.json().catch(() => ({}));
  const rawPhone = typeof body.phone === "string" ? body.phone : "";
  const phone = normalizeIndoPhone(rawPhone);
  const token = typeof body.token === "string" ? body.token.trim() : "";

  if (!isValidE164Phone(phone)) {
    return NextResponse.json(
      { error: "Enter a valid phone number (e.g. 081234567890 or +6281234567890)." },
      { status: 400 },
    );
  }

  const isVerify = Boolean(token);
  const ipAllowed = await rateLimit(`otp:${isVerify ? "verify" : "send"}:ip:${ip}`, isVerify ? 10 : 5, 300);
  const phoneAllowed = await rateLimit(`otp:${isVerify ? "verify" : "send"}:phone:${phone}`, isVerify ? 6 : 3, 300);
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

  if (isVerify) {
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
