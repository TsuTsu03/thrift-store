import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts, type SortKey } from "@/lib/data";
import { ProductGrid } from "@/components/ProductGrid";
import { ShopControls } from "@/components/ShopControls";
import { categoryName } from "@/lib/categories";

export const metadata: Metadata = { title: "Shop All" };

function asArray(v: string | string[] | undefined): string[] {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;

  const products = await getProducts({
    search: typeof sp.search === "string" ? sp.search : undefined,
    category,
    sizes: asArray(sp.size),
    conditions: asArray(sp.condition),
    sort: (typeof sp.sort === "string" ? sp.sort : "newest") as SortKey,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-brand-700">
          {category ? categoryName(category) : "Shop All"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          One-of-a-kind pre-loved pieces. When it&apos;s gone, it&apos;s gone.
        </p>
      </header>

      <Suspense fallback={null}>
        <ShopControls resultCount={products.length} />
      </Suspense>

      <div className="mt-8">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
