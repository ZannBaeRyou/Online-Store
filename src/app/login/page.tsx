"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { sanitizeNextPath } from "@/lib/safe-next";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function LoginForm() {
  const params = useSearchParams();
  const nextPath = sanitizeNextPath(params.get("next"), "/shop");
  const urlError = params.get("error");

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

  return (
    <div className="w-full max-w-sm rounded-[2.25rem] border border-white/10 bg-obsidian p-8 text-white shadow-2xl md:p-9">
      <p className="text-[11px] uppercase tracking-[0.35em] text-gold">Member access</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight">Sign in to FZN</h1>
      <p className="mt-2 text-xs leading-relaxed text-white/60">
        Continue with your verified Google or Facebook account.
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
          className="flex w-full items-center justify-center rounded-full border border-white/15 bg-charcoal/80 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
        >
          <span className="inline-flex w-48 items-center gap-3">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#1877F2" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
            </svg>
            <span>Continue with Facebook</span>
          </span>
        </button>
      </div>

      {feedback && (
        <p className="mt-5 text-center text-xs text-gold" role="status">
          {feedback}
        </p>
      )}

      <p className="mt-7 text-center text-[11px] text-white/40">
        Portfolio demo ·{" "}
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
      <main className="grid min-h-screen lg:grid-cols-12">
        <section className="relative flex flex-col justify-between overflow-hidden bg-obsidian px-8 pb-12 pt-32 text-white md:px-14 lg:col-span-6 lg:py-14 lg:pt-36">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(176,141,60,0.22),transparent_60%)]" />
          <div className="relative z-10 max-w-md">
            <p className="text-[11px] uppercase tracking-[0.35em] text-gold">FZN Member Vault</p>
            <h2 className="mt-4 text-4xl font-medium leading-[1.08] tracking-tight md:text-5xl">
              Curated gear.
              <br />
              Instant access.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Reserve flagship peripherals in your bag, track simulated demo orders, and manage your
              member profile in one place.
            </p>
          </div>

          <div className="relative z-10 mt-12 flex items-end justify-between">
            <div className="select-none text-[18vw] font-semibold leading-[0.85] tracking-tighter text-white/[0.06] lg:text-[9vw]">
              FZN
            </div>
            <div className="text-right font-mono text-[11px] uppercase tracking-widest text-white/40">
              <div>48 Studio Pieces</div>
              <div className="mt-1 text-gold">Curated by Fauzan</div>
            </div>
          </div>
        </section>

        <section className="fog-surface flex items-center justify-center bg-ivory px-6 py-16 lg:col-span-6 lg:pt-28">
          <Suspense fallback={<div className="h-[340px] w-full max-w-sm rounded-[2.25rem] bg-obsidian" />}>
            <LoginForm />
          </Suspense>
        </section>
      </main>
    </PageTransition>
  );
}
