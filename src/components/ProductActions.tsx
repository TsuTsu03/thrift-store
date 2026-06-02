"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import { useBag } from "@/lib/store";
import { storeConfig } from "@/lib/config";

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const add = useBag((s) => s.add);
  const inBag = useBag((s) => s.items.some((i) => i.id === product.id));

  if (product.status === "sold") {
    return (
      <div className="rounded-xl border border-sand bg-sand/50 p-4 text-center text-sm font-medium text-muted">
        This piece has found a new home 💚
        <Link
          href="/shop"
          className="mt-2 block font-semibold text-brand-600 hover:text-brand-700"
        >
          Browse similar items →
        </Link>
      </div>
    );
  }

  const reserved = product.status === "reserved";

  return (
    <div className="space-y-3">
      {reserved && (
        <p className="rounded-lg bg-amber/10 px-3 py-2 text-sm font-medium text-amber">
          Currently reserved — add to your bag to join the waitlist.
        </p>
      )}

      {inBag ? (
        <div className="flex gap-3">
          <button
            disabled
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-100 py-3.5 text-sm font-semibold text-brand-700"
          >
            <Check className="h-5 w-5" /> In your bag
          </button>
          <button
            onClick={() => router.push("/bag")}
            className="flex-1 rounded-full bg-accent-500 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
          >
            Reserve now →
          </button>
        </div>
      ) : (
        <button
          onClick={() => add(product)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-600 hover:shadow-md"
        >
          <ShoppingBag className="h-5 w-5" />
          Add to bag
        </button>
      )}

      <a
        href={storeConfig.contact.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-full border border-brand-300 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
      >
        <MessageCircle className="h-4 w-4" />
        Ask on Instagram
      </a>
    </div>
  );
}
