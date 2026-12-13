"use client";

import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function SignOutButton({ variant = "light" }: { variant?: "light" | "dark" }) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const styles =
    variant === "dark"
      ? "border-white/15 text-white/75 hover:border-red-400 hover:text-red-300"
      : "border-black/15 text-obsidian hover:border-red-700 hover:text-red-700";

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className={`rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-widest transition-colors ${styles}`}
    >
      Sign out
    </button>
  );
}
