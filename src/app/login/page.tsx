"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { sanitizeNextPath } from "@/lib/safe-next";
import { normalizeIndoPhone } from "@/lib/phone";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = sanitizeNextPath(params.get("next"), "/shop");
  const urlError = params.get("error");

  const [phone, setPhone] = useState("+62");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(urlError ? "Authentication failed. Please try again." : "");

  useEffect(() => {
    // Clear OAuth loading lock if the user cancels and returns via browser Back (bfcache).
    const resetBusy = () => setBusy(false);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") setBusy(false);
    };
    window.addEventListener("pageshow", resetBusy);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("pageshow", resetBusy);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  async function signInOAuth(provider: "google" | "facebook") {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFeedback("Supabase keys are not configured in .env.local yet.");
      return;
    }
    setBusy(true);
    setFeedback("");
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) {
      setFeedback(error.message);
      setBusy(false);
    }
  }

  async function requestOtp(verifyToken?: string) {
    const normalized = normalizeIndoPhone(phone);
    setPhone(normalized);
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(verifyToken ? { phone: normalized, token: verifyToken } : { phone: normalized }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data.error ?? "OTP request failed.");
        setBusy(false);
        return;
      }
      if (data.verified) {
        router.push(nextPath);
        router.refresh();
        return;
      }
      setOtpSent(true);
      setFeedback("Verification code sent via SMS.");
    } catch {
      setFeedback("Network error while sending OTP.");
    } finally {
      setBusy(false);
    }
  }

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    void requestOtp(otpSent ? otp : undefined);
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[2.5rem] border border-white/10 bg-charcoal p-8 text-white shadow-2xl md:p-10">
      <p className="text-xs uppercase tracking-[0.35em] text-gold">Member access</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight">Sign in to FZN</h1>
      <p className="mt-2 text-sm text-white/60">
        Create or access your account to reserve gear in your cart and track orders.
      </p>

      <div className="mt-8 space-y-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => signInOAuth("google")}
          className="flex w-full items-center justify-center rounded-full bg-ivory px-6 py-3.5 text-sm font-medium text-obsidian transition-colors hover:bg-gold hover:text-white disabled:opacity-50"
        >
          <span className="inline-flex w-48 items-center gap-3">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google</span>
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => signInOAuth("facebook")}
          className="flex w-full items-center justify-center rounded-full border border-white/15 bg-obsidian/60 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
        >
          <span className="inline-flex w-48 items-center gap-3">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#1877F2" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
            </svg>
            <span>Continue with Facebook</span>
          </span>
        </button>
      </div>

      <div className="my-7 flex items-center gap-3 text-xs uppercase tracking-widest text-white/35">
        <span className="h-px flex-1 bg-white/10" />
        <span>or phone otp</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handlePhoneSubmit} className="space-y-3">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="081234567890 or +6281234567890"
          readOnly={otpSent}
          required
          className={`w-full rounded-full border border-white/15 bg-obsidian px-5 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold ${
            otpSent ? "opacity-60" : ""
          }`}
        />

        {otpSent && (
          <>
            <input
              type="text"
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6-digit SMS code"
              required
              className="w-full rounded-full border border-white/15 bg-obsidian px-5 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold"
            />
            <div className="flex items-center justify-between px-2 text-[11px] text-white/55">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setFeedback("");
                }}
                className="underline-offset-4 transition-colors hover:text-white hover:underline disabled:opacity-50"
              >
                Change number
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void requestOtp()}
                className="text-gold underline-offset-4 transition-colors hover:text-white hover:underline disabled:opacity-50"
              >
                Resend code
              </button>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full border border-gold/60 bg-gold/15 px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-white disabled:opacity-50"
        >
          {otpSent ? "Verify & continue" : "Send SMS code"}
        </button>
      </form>

      {feedback && (
        <p className="mt-4 text-center text-xs text-gold" role="status">
          {feedback}
        </p>
      )}

      <p className="mt-6 text-center text-[11px] text-white/40">
        Portfolio demo · Facebook Login requires tester approval until app review ·{" "}
        <Link href="/shop" className="underline hover:text-white">
          Return to shop
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <PageTransition>
      <main className="flex min-h-screen items-center justify-center bg-obsidian px-6 pb-16 pt-32">
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-[2.5rem] bg-charcoal" />}>
          <LoginForm />
        </Suspense>
      </main>
    </PageTransition>
  );
}
