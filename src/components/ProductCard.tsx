"use client";

import Link from "next/link";
import { Check, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/config";
import { useBag } from "@/lib/store";
import { ProductImage } from "./ProductImage";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const add = useBag((s) => s.add);
  const inBag = useBag((s) => s.items.some((i) => i.id === product.id));

  const sold = product.status === "sold";
  const reserved = product.status === "reserved";
  const available = product.status === "available";
  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(
          (1 - product.price / product.comparePrice) * 100
        )
      : null;

  return (
    <div className="group animate-fade-up">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative">
          <ProductImage
            src={product.images[0]}
            alt={product.title}
            brand={product.brand}
            className={cn("rounded-2xl", (sold || reserved) && "opacity-90")}
          />

          {/* Status / deal badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {sold && (
              <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                Sold
              </span>
            )}
            {reserved && (
              <span className="rounded-full bg-amber px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                Reserved
              </span>
            )}
            {discount && available && (
              <span className="rounded-full bg-accent-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                −{discount}%
              </span>
            )}
          </div>

          {product.laundered && (
            <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-brand-700 shadow-sm">
              ✦ Laundered
            </span>
          )}

          {/* Quick reserve */}
          {available && (
            <button
              onClick={(e) => {
                e.preventDefault();
                add(product);
              }}
              aria-label={inBag ? "In your bag" : "Add to bag"}
              className={cn(
                "absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-all",
                inBag
                  ? "bg-brand-600 text-white"
                  : "bg-white text-brand-700 opacity-0 group-hover:opacity-100 hover:bg-accent-500 hover:text-white"
              )}
            >
              {inBag ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </button>
          )}
        </div>

        <div className="mt-3 px-0.5">
          {product.brand && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {product.brand}
            </p>
          )}
          <h3 className="mt-0.5 line-clamp-1 text-sm font-medium text-ink">
            {product.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-base font-semibold text-brand-700">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-sm text-muted line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">
            {product.condition}
            {product.size ? ` · Size ${product.size}` : ""}
          </p>
        </div>
      </Link>
    </div>
  );
}
