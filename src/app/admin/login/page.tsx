"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock, ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { storeConfig } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setLoading(false);
    if (error) setError(error.message);
    else {
      router.push("/admin");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-brand-700">
            Seller Login
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage {storeConfig.name}&apos;s inventory & orders.
          </p>
        </div>

        {!configured ? (
          <div className="mt-8 rounded-2xl border border-amber/30 bg-amber/10 p-5 text-sm text-ink/80">
            <p className="font-semibold text-amber">Demo mode</p>
            <p className="mt-1">
              Supabase isn&apos;t connected yet, so there&apos;s no login. You can
              still explore the full dashboard with sample data.
            </p>
            <Link
              href="/admin"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Enter dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="mt-8 space-y-4 rounded-2xl border border-sand bg-white p-6"
          >
            <div>
              <label className="text-sm font-medium text-ink/80">Email</label>
              <input
                name="email"
                type="email"
                required
                className="mt-1.5 w-full rounded-xl border border-sand px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink/80">Password</label>
              <input
                name="password"
                type="password"
                required
                className="mt-1.5 w-full rounded-xl border border-sand px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-accent-50 px-3 py-2 text-sm text-accent-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log in"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-muted hover:text-brand-600">
            ← Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
