"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, ClipboardList, Store, LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { storeConfig } from "@/lib/config";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
];

export function AdminNav({
  demo,
  email,
}: {
  demo: boolean;
  email: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    if (isSupabaseConfigured()) {
      await createClient().auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="lg:w-60 lg:shrink-0">
      <div className="rounded-2xl border border-sand bg-white p-4 lg:sticky lg:top-20">
        <div className="px-2 pb-3">
          <p className="font-display text-lg font-semibold text-brand-700">
            {storeConfig.shortName}
          </p>
          <p className="truncate text-xs text-muted">
            {demo ? "Demo seller" : email ?? "Seller"}
          </p>
        </div>

        <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {links.map((l) => {
            const active =
              l.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-600 text-white"
                    : "text-ink/70 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                <l.icon className="h-4.5 w-4.5" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-3 border-t border-sand pt-3 lg:block">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-brand-50"
          >
            <Store className="h-4.5 w-4.5" /> View store
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-accent-50 hover:text-accent-600"
          >
            <LogOut className="h-4.5 w-4.5" /> {demo ? "Exit" : "Log out"}
          </button>
        </div>
      </div>
    </aside>
  );
}
