"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2, Star } from "lucide-react";
import type { Product, ProductStatus } from "@/lib/types";
import { formatPrice } from "@/lib/config";
import { deleteProduct, setProductStatus } from "@/lib/actions";
import { ProductImage } from "@/components/ProductImage";
import { cn } from "@/lib/utils";

const statusOptions: ProductStatus[] = ["available", "reserved", "sold"];

export function AdminProductList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filtered = products.filter((p) =>
    [p.title, p.brand].filter(Boolean).some((f) =>
      f!.toLowerCase().includes(query.toLowerCase())
    )
  );

  async function changeStatus(id: string, status: ProductStatus) {
    setBusy(id);
    await setProductStatus(id, status);
    router.refresh();
    setBusy(null);
  }

  async function onDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
    setBusy(id);
    await deleteProduct(id);
    router.refresh();
    setBusy(null);
  }

  return (
    <div className="rounded-2xl border border-sand bg-white">
      <div className="border-b border-sand p-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products…"
          className="w-full max-w-xs rounded-full border border-sand px-4 py-2 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
        />
      </div>

      <ul className="divide-y divide-sand">
        {filtered.map((p) => (
          <li
            key={p.id}
            className={cn(
              "flex flex-wrap items-center gap-4 p-4 transition-opacity",
              busy === p.id && "opacity-50"
            )}
          >
            <ProductImage
              src={p.images[0]}
              alt={p.title}
              brand={p.brand}
              aspect="aspect-square"
              className="w-14 rounded-lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-medium text-ink">{p.title}</p>
                {p.featured && (
                  <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                )}
              </div>
              <p className="text-xs text-muted">
                {p.brand ?? "—"} · {p.condition}
                {p.size ? ` · ${p.size}` : ""}
              </p>
            </div>

            <span className="font-semibold text-brand-700">
              {formatPrice(p.price)}
            </span>

            <select
              value={p.status}
              onChange={(e) =>
                changeStatus(p.id, e.target.value as ProductStatus)
              }
              className="rounded-lg border border-sand px-2.5 py-1.5 text-sm capitalize outline-none focus:border-brand-300"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <Link
                href={`/admin/products/${p.id}`}
                className="rounded-lg p-2 text-muted transition-colors hover:bg-brand-50 hover:text-brand-700"
                aria-label="Edit"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                onClick={() => onDelete(p.id, p.title)}
                className="rounded-lg p-2 text-muted transition-colors hover:bg-accent-50 hover:text-accent-600"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-5 py-10 text-center text-sm text-muted">
            No products found.
          </li>
        )}
      </ul>
    </div>
  );
}
