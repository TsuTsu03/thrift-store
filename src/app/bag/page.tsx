"use client";

import Link from "next/link";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useBag, bagTotal } from "@/lib/store";
import { formatPrice } from "@/lib/config";
import { ProductImage } from "@/components/ProductImage";

export default function BagPage() {
  const items = useBag((s) => s.items);
  const remove = useBag((s) => s.remove);
  const total = bagTotal(items);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
          <ShoppingBag className="h-7 w-7 text-brand-500" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Reserve your favourite pre-loved finds before someone else does.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          Start shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-brand-700">
        Reservation Bag
      </h1>
      <p className="mt-1 text-sm text-muted">
        {items.length} {items.length === 1 ? "item" : "items"} ready to reserve.
      </p>

      <ul className="mt-6 divide-y divide-sand rounded-2xl border border-sand bg-white">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-4 p-4">
            <Link href={`/product/${i.slug}`} className="shrink-0">
              <ProductImage
                src={i.image}
                alt={i.title}
                brand={i.brand}
                aspect="aspect-square"
                className="w-20 rounded-lg"
              />
            </Link>
            <div className="min-w-0 flex-1">
              {i.brand && (
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {i.brand}
                </p>
              )}
              <Link
                href={`/product/${i.slug}`}
                className="line-clamp-1 font-medium text-ink hover:text-brand-600"
              >
                {i.title}
              </Link>
              <p className="mt-0.5 font-semibold text-brand-700">
                {formatPrice(i.price)}
              </p>
            </div>
            <button
              onClick={() => remove(i.id)}
              aria-label="Remove"
              className="rounded-full p-2 text-muted transition-colors hover:bg-accent-50 hover:text-accent-600"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl border border-sand bg-white p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Subtotal</span>
          <span className="font-medium text-ink">{formatPrice(total)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-sm">
          <span className="text-muted">Shipping</span>
          <span className="text-muted">Confirmed after reservation</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-sand pt-3">
          <span className="font-semibold text-ink">Total</span>
          <span className="font-display text-xl font-semibold text-brand-700">
            {formatPrice(total)}
          </span>
        </div>
        <Link
          href="/checkout"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          Proceed to reserve <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-3 text-center text-xs text-muted">
          No payment is collected here — the seller confirms your total first.
        </p>
      </div>
    </div>
  );
}
