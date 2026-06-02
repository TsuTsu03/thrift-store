"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  AtSign,
  Phone,
  Mail,
  MessageCircle,
  Truck,
  Handshake,
} from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/config";
import { timeAgo, cn } from "@/lib/utils";
import { setOrderStatus } from "@/lib/actions";
import { OrderStatusBadge } from "./OrderStatusBadge";

const flow: OrderStatus[] = [
  "pending",
  "confirmed",
  "paid",
  "shipped",
  "completed",
  "cancelled",
];

const contactIcon = {
  instagram: AtSign,
  messenger: MessageCircle,
  phone: Phone,
  email: Mail,
};

export function AdminOrderList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(orders[0]?.id ?? null);
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const shown =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  async function change(id: string, status: OrderStatus) {
    setBusy(id);
    await setOrderStatus(id, status);
    router.refresh();
    setBusy(null);
  }

  return (
    <div>
      {/* Status filter */}
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {(["all", ...flow] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition-colors",
              filter === s
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-sand bg-white text-ink/70 hover:border-brand-300"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand bg-white/50 px-6 py-16 text-center text-sm text-muted">
          No orders here yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((o) => {
            const Icon = contactIcon[o.contactMethod];
            const expanded = open === o.id;
            return (
              <li
                key={o.id}
                className={cn(
                  "overflow-hidden rounded-2xl border border-sand bg-white transition-opacity",
                  busy === o.id && "opacity-50"
                )}
              >
                <button
                  onClick={() => setOpen(expanded ? null : o.id)}
                  className="flex w-full items-center gap-4 p-4 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-ink">
                        {o.buyerName}
                      </p>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-xs text-muted">
                      {o.items.length} {o.items.length === 1 ? "item" : "items"} ·{" "}
                      {timeAgo(o.createdAt)}
                    </p>
                  </div>
                  <span className="font-semibold text-brand-700">
                    {formatPrice(o.subtotal)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-muted transition-transform",
                      expanded && "rotate-180"
                    )}
                  />
                </button>

                {expanded && (
                  <div className="border-t border-sand bg-cream/40 p-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Buyer + delivery */}
                      <div className="space-y-2 text-sm">
                        <p className="flex items-center gap-2 text-ink/80">
                          <Icon className="h-4 w-4 text-brand-600" />
                          <span className="font-medium">{o.buyerContact}</span>
                        </p>
                        <p className="flex items-center gap-2 text-ink/80">
                          {o.deliveryMethod === "ship" ? (
                            <Truck className="h-4 w-4 text-brand-600" />
                          ) : (
                            <Handshake className="h-4 w-4 text-brand-600" />
                          )}
                          {o.deliveryMethod === "ship" ? "Ship" : "Meet-up"} ·{" "}
                          <span className="uppercase">{o.paymentMethod}</span>
                        </p>
                        {o.address && (
                          <p className="text-ink/70">📍 {o.address}</p>
                        )}
                        {o.note && (
                          <p className="rounded-lg bg-white p-2 text-ink/70">
                            “{o.note}”
                          </p>
                        )}
                      </div>

                      {/* Items */}
                      <ul className="space-y-1.5 text-sm">
                        {o.items.map((i, idx) => (
                          <li
                            key={idx}
                            className="flex justify-between gap-3 text-ink/80"
                          >
                            <span className="line-clamp-1">{i.title}</span>
                            <span className="shrink-0 font-medium">
                              {formatPrice(i.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Status actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sand pt-4">
                      <span className="text-xs font-medium text-muted">
                        Update status:
                      </span>
                      {flow.map((s) => (
                        <button
                          key={s}
                          onClick={() => change(o.id, s)}
                          disabled={o.status === s}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                            o.status === s
                              ? "bg-brand-600 text-white"
                              : "bg-white text-ink/70 ring-1 ring-sand hover:ring-brand-300"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
