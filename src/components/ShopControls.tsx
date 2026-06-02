"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { categories, conditions, sizes } from "@/lib/categories";
import { cn } from "@/lib/utils";

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function ShopControls({ resultCount }: { resultCount: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [openFilters, setOpenFilters] = useState(false);
  const [search, setSearch] = useState(params.get("search") ?? "");

  const activeCategory = params.get("category") ?? "";
  const activeSort = params.get("sort") ?? "newest";
  const activeSizes = params.getAll("size");
  const activeConditions = params.getAll("condition");

  const update = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(params.toString());
      mutate(next);
      startTransition(() => {
        router.replace(`/shop?${next.toString()}`, { scroll: false });
      });
    },
    [params, router]
  );

  // Debounce the search box → URL
  useEffect(() => {
    const current = params.get("search") ?? "";
    if (search === current) return;
    const t = setTimeout(() => {
      update((p) => {
        if (search) p.set("search", search);
        else p.delete("search");
      });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const toggleMulti = (key: string, value: string) =>
    update((p) => {
      const existing = p.getAll(key);
      p.delete(key);
      if (existing.includes(value))
        existing.filter((v) => v !== value).forEach((v) => p.append(key, v));
      else [...existing, value].forEach((v) => p.append(key, v));
    });

  const setCategory = (slug: string) =>
    update((p) => {
      if (slug && p.get("category") !== slug) p.set("category", slug);
      else p.delete("category");
    });

  const clearAll = () => {
    setSearch("");
    startTransition(() => router.replace("/shop", { scroll: false }));
  };

  const activeFilterCount =
    (activeCategory ? 1 : 0) + activeSizes.length + activeConditions.length;

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, item, or keyword…"
            className="w-full rounded-full border border-sand bg-white py-2.5 pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-muted focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setOpenFilters((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2.5 text-sm font-medium transition-colors hover:border-brand-300 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={activeSort}
            onChange={(e) =>
              update((p) => p.set("sort", e.target.value))
            }
            className="rounded-full border border-sand bg-white px-4 py-2.5 text-sm font-medium outline-none transition-colors hover:border-brand-300 focus:border-brand-300"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category pills (always visible, horizontally scrollable on mobile) */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <Pill active={!activeCategory} onClick={() => setCategory("")}>
          All
        </Pill>
        {categories.map((c) => (
          <Pill
            key={c.slug}
            active={activeCategory === c.slug}
            onClick={() => setCategory(c.slug)}
          >
            <span aria-hidden>{c.icon}</span> {c.name}
          </Pill>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-muted">
        <span className={cn(isPending && "opacity-50")}>
          {resultCount} {resultCount === 1 ? "item" : "items"}
        </span>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 font-medium text-accent-600 hover:text-accent-700"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Detailed filters: sidebar on desktop, collapsible on mobile */}
      <div
        className={cn(
          "mt-4 grid gap-6 overflow-hidden rounded-2xl border border-sand bg-white/60 p-4 transition-all lg:max-h-none lg:opacity-100",
          openFilters ? "max-h-[40rem] opacity-100" : "max-h-0 border-0 p-0 opacity-0 lg:p-4"
        )}
      >
        <FilterBlock title="Size">
          {sizes.map((s) => (
            <Chip
              key={s}
              active={activeSizes.includes(s)}
              onClick={() => toggleMulti("size", s)}
            >
              {s}
            </Chip>
          ))}
        </FilterBlock>
        <FilterBlock title="Condition">
          {conditions.map((c) => (
            <Chip
              key={c}
              active={activeConditions.includes(c)}
              onClick={() => toggleMulti("condition", c)}
            >
              {c}
            </Chip>
          ))}
        </FilterBlock>
      </div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        active
          ? "border-brand-600 bg-brand-600 text-white"
          : "border-sand bg-white text-ink/70 hover:border-brand-300 hover:text-brand-700"
      )}
    >
      {children}
    </button>
  );
}

function FilterBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
        {title}
      </h4>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3 py-1.5 text-sm transition-colors",
        active
          ? "border-brand-600 bg-brand-50 font-medium text-brand-700"
          : "border-sand bg-white text-ink/70 hover:border-brand-300"
      )}
    >
      {children}
    </button>
  );
}
