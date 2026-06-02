import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, MessageCircle, Clock } from "lucide-react";
import { storeConfig } from "@/lib/config";

export const metadata: Metadata = { title: "Reservation confirmed" };

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; demo?: string }>;
}) {
  const { id, demo } = await searchParams;
  const { payment, contact } = storeConfig;

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
        <CheckCircle2 className="h-9 w-9 text-brand-600" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold text-brand-700">
        Reservation received! 🎉
      </h1>
      <p className="mt-2 text-muted">
        Thank you for shopping pre-loved. We&apos;ve held your item(s) and will
        reach out shortly to confirm availability and your total.
      </p>

      {id && (
        <p className="mt-4 inline-block rounded-full bg-sand px-4 py-1.5 text-sm font-medium text-ink/70">
          Reference: <span className="font-semibold">{id}</span>
        </p>
      )}

      {demo && (
        <p className="mx-auto mt-4 max-w-md rounded-lg bg-amber/10 px-4 py-2 text-xs text-amber">
          Demo mode: this reservation was simulated. Connect Supabase to save
          real orders.
        </p>
      )}

      {/* What happens next */}
      <div className="mt-8 rounded-2xl border border-sand bg-white p-6 text-left">
        <h2 className="font-semibold text-ink">What happens next</h2>
        <ol className="mt-4 space-y-4 text-sm">
          <Step n={1} icon={<Clock className="h-4 w-4" />}>
            The seller confirms availability and computes your total including
            shipping (usually within a few hours).
          </Step>
          <Step n={2} icon={<MessageCircle className="h-4 w-4" />}>
            You&apos;ll get the final amount and payment instructions via your
            chosen contact method.
          </Step>
          <Step n={3} icon={<CheckCircle2 className="h-4 w-4" />}>
            Pay, and your order ships out or is set for meet-up. Easy!
          </Step>
        </ol>

        <div className="mt-6 rounded-xl bg-brand-50 p-4 text-sm">
          <p className="font-medium text-brand-700">Payment options (for reference)</p>
          <ul className="mt-2 space-y-1 text-brand-700/90">
            {payment.gcash.enabled && (
              <li>GCash: {payment.gcash.number} ({payment.gcash.name})</li>
            )}
            {payment.bankTransfer.enabled && (
              <li>
                {payment.bankTransfer.bank}: {payment.bankTransfer.account} (
                {payment.bankTransfer.name})
              </li>
            )}
            {payment.cod.enabled && <li>COD: {payment.cod.note}</li>}
          </ul>
          <p className="mt-2 text-xs text-brand-700/70">
            Please wait for the seller&apos;s confirmation before sending any
            payment.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/shop"
          className="rounded-full bg-accent-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          Keep shopping
        </Link>
        <a
          href={contact.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-brand-300 px-6 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
        >
          <MessageCircle className="h-4 w-4" /> Message the seller
        </a>
      </div>
    </div>
  );
}

function Step({
  n,
  icon,
  children,
}: {
  n: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
        {icon}
      </span>
      <span className="text-ink/80">{children}</span>
    </li>
  );
}
