import Link from "next/link";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import SignOutButton from "@/components/SignOutButton";
import { createSupabaseServerClient, isAdminUser, requireUser } from "@/lib/supabase/server";

async function AccountBody() {
  const user = await requireUser("/account");
  const isAdmin = await isAdminUser(user.id);
  const supabase = await createSupabaseServerClient();
  const { data: profile } = supabase
    ? await supabase.from("profiles").select("full_name, phone, role").eq("id", user.id).single()
    : { data: null };

  return (
    <div className="space-y-8 rounded-[2.5rem] border border-black/10 bg-white/80 p-8 md:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Member account</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-obsidian">
            {profile?.full_name || user.email || user.phone || "NOIR Member"}
          </h1>
          <p className="mt-1 text-sm text-stone">{user.email ?? profile?.phone ?? user.id}</p>
        </div>
        <span className="rounded-full bg-obsidian px-4 py-1.5 text-[11px] uppercase tracking-widest text-gold">
          {profile?.role ?? "customer"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/orders"
          className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-ivory transition-colors hover:bg-gold"
        >
          Order history
        </Link>
        <Link
          href="/cart"
          className="rounded-full border border-black/15 px-6 py-3 text-xs uppercase tracking-widest text-obsidian transition-colors hover:border-gold"
        >
          View cart
        </Link>
        {isAdmin && (
          <Link
            href="/admin"
            className="rounded-full border border-gold bg-gold/10 px-6 py-3 text-xs font-medium uppercase tracking-widest text-gold-hover transition-colors hover:bg-gold hover:text-white"
          >
            Admin console
          </Link>
        )}
        <SignOutButton />
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-ivory pb-24 pt-32">
        <div className="mx-auto max-w-3xl px-6 md:px-14">
          <Suspense fallback={<div className="h-64 rounded-[2.5rem] bg-black/5" />}>
            <AccountBody />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}
