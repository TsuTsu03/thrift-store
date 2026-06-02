import Link from "next/link";
import type { Metadata } from "next";
import {
  Search,
  ShoppingBag,
  MessageCircle,
  Truck,
  ShieldCheck,
  Sparkles,
  Recycle,
  HandCoins,
} from "lucide-react";
import { storeConfig } from "@/lib/config";

export const metadata: Metadata = { title: "How it Works" };

const steps = [
  {
    icon: Search,
    title: "Browse & search",
    body: "Filter by category, size, condition, or price. Use the AI assistant for instant help finding your size or fit.",
  },
  {
    icon: ShoppingBag,
    title: "Reserve your finds",
    body: "Add one-of-a-kind pieces to your bag and reserve them. This holds the item so no one else can grab it.",
  },
  {
    icon: MessageCircle,
    title: "We confirm",
    body: "The seller confirms availability and your total (including shipping) through your chosen contact method.",
  },
  {
    icon: Truck,
    title: "Pay & receive",
    body: "Pay via GCash, bank transfer, or COD, then we ship nationwide or arrange a meet-up. Done!",
  },
];

const promises = [
  { icon: ShieldCheck, title: "Authenticity guaranteed", body: "Every branded piece is inspected and verified before listing." },
  { icon: Sparkles, title: "Cleaned & ready", body: "Items marked “laundered” are freshly washed and pressed." },
  { icon: Recycle, title: "Kinder to the planet", body: "Second-hand keeps great clothing out of landfills." },
  { icon: HandCoins, title: "Honest pricing", body: "Fair prices, clearly listed flaws, no surprises." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
          <Recycle className="h-3.5 w-3.5" /> Pre-loved, done right
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-brand-800 sm:text-4xl">
          How {storeConfig.name} works
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          {storeConfig.reservationPolicy}
        </p>
      </div>

      {/* Steps */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <div
            key={s.title}
            className="relative rounded-2xl border border-sand bg-white p-6"
          >
            <span className="absolute right-5 top-5 font-display text-3xl font-semibold text-brand-100">
              {i + 1}
            </span>
            <s.icon className="h-8 w-8 text-brand-600" />
            <h3 className="mt-4 font-semibold text-ink">{s.title}</h3>
            <p className="mt-1.5 text-sm text-muted">{s.body}</p>
          </div>
        ))}
      </div>

      {/* Promises */}
      <h2 className="mt-16 text-center font-display text-2xl font-semibold text-brand-700">
        Our promise to you
      </h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {promises.map((p) => (
          <div
            key={p.title}
            className="flex gap-4 rounded-2xl border border-sand bg-white p-6"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <p.icon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Payment & shipping */}
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-sand bg-white p-6">
          <h3 className="font-semibold text-ink">Payment options</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {storeConfig.payment.gcash.enabled && <li>• GCash</li>}
            {storeConfig.payment.bankTransfer.enabled && (
              <li>• Bank transfer ({storeConfig.payment.bankTransfer.bank})</li>
            )}
            {storeConfig.payment.cod.enabled && (
              <li>• Cash on Delivery — {storeConfig.payment.cod.note}</li>
            )}
          </ul>
        </div>
        <div className="rounded-2xl border border-sand bg-white p-6">
          <h3 className="font-semibold text-ink">Shipping & meet-ups</h3>
          <p className="mt-3 text-sm text-muted">{storeConfig.shipping.note}</p>
          <p className="mt-2 text-sm text-muted">
            Couriers: {storeConfig.shipping.couriers.join(", ")}.
          </p>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          Start shopping
        </Link>
      </div>
    </div>
  );
}
