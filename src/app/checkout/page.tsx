"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { useBag, bagTotal } from "@/lib/store";
import { formatPrice, storeConfig } from "@/lib/config";
import { createReservation } from "@/lib/actions";
import { cn } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useBag((s) => s.items);
  const clear = useBag((s) => s.clear);
  const total = bagTotal(items);

  const [contactMethod, setContactMethod] = useState<
    "instagram" | "messenger" | "phone" | "email"
  >("instagram");
  const [paymentMethod, setPaymentMethod] = useState<"gcash" | "bank" | "cod">(
    "gcash"
  );
  const [deliveryMethod, setDeliveryMethod] = useState<"ship" | "meetup">("ship");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-muted">Your bag is empty.</p>
        <Link href="/shop" className="mt-4 inline-block font-semibold text-brand-600">
          Browse items →
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    const res = await createReservation({
      buyerName: String(fd.get("buyerName") ?? ""),
      buyerContact: String(fd.get("buyerContact") ?? ""),
      contactMethod,
      paymentMethod,
      deliveryMethod,
      address: String(fd.get("address") ?? ""),
      note: String(fd.get("note") ?? ""),
      items,
    });
    setLoading(false);

    if (res.ok) {
      clear();
      router.push(
        `/order/confirmed?id=${encodeURIComponent(res.orderId ?? "")}${
          res.demo ? "&demo=1" : ""
        }`
      );
    } else {
      setError(res.error ?? "Something went wrong.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-brand-700">
        Reserve your items
      </h1>
      <p className="mt-1 text-sm text-muted">
        Tell us how to reach you. The seller will confirm availability and your
        total (with shipping) shortly.
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Form */}
        <div className="space-y-6">
          <Section title="Your details">
            <Field label="Full name" name="buyerName" required placeholder="Juan Dela Cruz" />
            <div>
              <Label>How should we contact you?</Label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(["instagram", "messenger", "phone", "email"] as const).map((m) => (
                  <Choice
                    key={m}
                    active={contactMethod === m}
                    onClick={() => setContactMethod(m)}
                    label={m[0].toUpperCase() + m.slice(1)}
                  />
                ))}
              </div>
              <input
                name="buyerContact"
                required
                placeholder={
                  contactMethod === "instagram"
                    ? "@your_handle"
                    : contactMethod === "phone"
                    ? "0917 123 4567"
                    : contactMethod === "email"
                    ? "you@email.com"
                    : "Your name on Messenger"
                }
                className="mt-2 w-full rounded-xl border border-sand bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
              />
            </div>
          </Section>

          <Section title="Delivery">
            <div className="grid grid-cols-2 gap-2">
              <Choice active={deliveryMethod === "ship"} onClick={() => setDeliveryMethod("ship")} label="🚚 Ship to me" />
              <Choice active={deliveryMethod === "meetup"} onClick={() => setDeliveryMethod("meetup")} label="🤝 Meet-up" />
            </div>
            {deliveryMethod === "ship" && (
              <Field
                label="Shipping address"
                name="address"
                textarea
                placeholder="House #, street, barangay, city, province, ZIP"
              />
            )}
          </Section>

          <Section title="Payment method">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {storeConfig.payment.gcash.enabled && (
                <Choice active={paymentMethod === "gcash"} onClick={() => setPaymentMethod("gcash")} label="GCash" />
              )}
              {storeConfig.payment.bankTransfer.enabled && (
                <Choice active={paymentMethod === "bank"} onClick={() => setPaymentMethod("bank")} label="Bank transfer" />
              )}
              {storeConfig.payment.cod.enabled && (
                <Choice active={paymentMethod === "cod"} onClick={() => setPaymentMethod("cod")} label="Cash on Delivery" />
              )}
            </div>
            <p className="text-xs text-muted">
              Payment details are sent after the seller confirms your order. No
              payment is collected on this site.
            </p>
          </Section>

          <Section title="Note (optional)">
            <Field name="note" textarea placeholder="Anything the seller should know?" />
          </Section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-sand bg-white p-5 lg:sticky lg:top-20">
          <h3 className="font-semibold text-ink">Order summary</h3>
          <ul className="mt-3 space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 text-sm">
                <span className="line-clamp-1 text-ink/80">
                  {i.brand ? `${i.brand} · ` : ""}
                  {i.title}
                </span>
                <span className="shrink-0 font-medium">{formatPrice(i.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-sand pt-4">
            <span className="font-semibold text-ink">Subtotal</span>
            <span className="font-display text-lg font-semibold text-brand-700">
              {formatPrice(total)}
            </span>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-accent-50 px-3 py-2 text-sm text-accent-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Reserving…
              </>
            ) : (
              "Confirm reservation"
            )}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
            <ShieldCheck className="h-3.5 w-3.5" /> Your info is only used to
            process this order.
          </p>
        </aside>
      </form>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-sand bg-white p-5">
      <h2 className="mb-4 font-semibold text-ink">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-sm font-medium text-ink/80">{children}</label>
  );
}

function Field({
  label,
  name,
  placeholder,
  required,
  textarea,
}: {
  label?: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  textarea?: boolean;
}) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      {textarea ? (
        <textarea
          name={name}
          required={required}
          placeholder={placeholder}
          rows={3}
          className={cn(
            "w-full resize-none rounded-xl border border-sand bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200",
            label && "mt-1.5"
          )}
        />
      ) : (
        <input
          name={name}
          required={required}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-xl border border-sand bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200",
            label && "mt-1.5"
          )}
        />
      )}
    </div>
  );
}

function Choice({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "border-brand-600 bg-brand-50 text-brand-700"
          : "border-sand bg-white text-ink/70 hover:border-brand-300"
      )}
    >
      {label}
    </button>
  );
}
