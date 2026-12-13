"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { sanitizeNextPath } from "@/lib/safe-next";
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

  async function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(otpSent ? { phone, token: otp } : { phone }),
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

  return (
    <div className="mx-auto w-full max-w-md rounded-[2.5rem] border border-white/10 bg-charcoal p-8 text-white shadow-2xl md:p-10">
      <p className="text-xs uppercase tracking-[0.35em] text-gold">Member access</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight">Sign in to NOIR</h1>
      <p className="mt-2 text-sm text-white/60">
        Create or access your account to reserve gear in your cart and track orders.
      </p>

      <div className="mt-8 space-y-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => signInOAuth("google")}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-ivory px-6 py-3.5 text-sm font-medium text-obsidian transition-colors hover:bg-gold hover:text-white disabled:opacity-50"
        >
          Continue with Google
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => signInOAuth("facebook")}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-obsidian/60 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
        >
          Continue with Facebook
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
          placeholder="+6281234567890"
          required
          className="w-full rounded-full border border-white/15 bg-obsidian px-5 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold"
        />

        {otpSent && (
          <input
            type="text"
            inputMode="numeric"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="6-digit SMS code"
            required
            className="w-full rounded-full border border-white/15 bg-obsidian px-5 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold"
          />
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
