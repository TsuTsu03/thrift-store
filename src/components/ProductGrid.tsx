import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { SearchX } from "lucide-react";

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-white/50 px-6 py-20 text-center">
        <SearchX className="h-10 w-10 text-muted/60" />
        <p className="mt-4 font-medium text-ink">No items match your filters</p>
        <p className="mt-1 text-sm text-muted">
          Try clearing a filter or searching for something else.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
