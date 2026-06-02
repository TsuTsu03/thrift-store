"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBag, Search, Sparkles } from "lucide-react";
import { storeConfig } from "@/lib/config";
import { categories } from "@/lib/categories";
import { useBag } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const count = useBag((s) => s.items.length);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/85 backdrop-blur supports-[backdrop-filter]:bg-cream/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          {storeConfig.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={storeConfig.logo} alt={storeConfig.name} className="h-9 w-auto" />
          ) : (
            <span className="font-display text-xl font-semibold tracking-tight text-brand-700">
              {storeConfig.name}
            </span>
          )}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/shop"
            className="text-sm font-medium text-ink/80 transition-colors hover:text-brand-600"
          >
            Shop All
          </Link>
          <div className="group relative">
            <button className="text-sm font-medium text-ink/80 transition-colors hover:text-brand-600">
              Categories
            </button>
            <div className="invisible absolute left-1/2 top-full w-56 -translate-x-1/2 pt-3 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
              <div className="rounded-xl border border-sand bg-white p-2 shadow-lg shadow-brand-900/5">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/shop?category=${c.slug}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-brand-50 hover:text-brand-700"
                  >
                    <span aria-hidden>{c.icon}</span>
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link
            href="/about"
            className="text-sm font-medium text-ink/80 transition-colors hover:text-brand-600"
          >
            How it Works
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Link
            href="/shop"
            aria-label="Search"
            className="rounded-full p-2.5 text-ink/70 transition-colors hover:bg-brand-50 hover:text-brand-700"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            href="/bag"
            aria-label="Reservation bag"
            className="relative rounded-full p-2.5 text-ink/70 transition-colors hover:bg-brand-50 hover:text-brand-700"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="rounded-full p-2.5 text-ink/70 transition-colors hover:bg-brand-50 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-t border-sand bg-cream transition-[max-height] duration-300 md:hidden",
          open ? "max-h-[28rem]" : "max-h-0"
        )}
      >
        <nav className="space-y-1 px-4 py-3">
          <Link
            href="/shop"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-brand-50"
          >
            Shop All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-brand-50"
            >
              <span aria-hidden>{c.icon}</span>
              {c.name}
            </Link>
          ))}
          <Link
            href="/about"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-brand-50"
          >
            <Sparkles className="h-4 w-4 text-accent-500" /> How it Works
          </Link>
        </nav>
      </div>
    </header>
  );
}
