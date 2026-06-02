import Link from "next/link";
import type { Metadata } from "next";
import {
  Package,
  Clock,
  CheckCircle2,
  Wallet,
  TrendingUp,
  Plus,
  ArrowRight,
} from "lucide-react";
import { getDashboardStats, getOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/config";
import { timeAgo } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [stats, orders] = await Promise.all([
    getDashboardStats(),
    getOrders(),
  ]);
  const recent = orders.slice(0, 5);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-brand-700">
          Dashboard
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat icon={<Package />} label="Available" value={stats.available} tone="brand" />
        <Stat icon={<Clock />} label="Reserved" value={stats.reserved} tone="amber" />
        <Stat icon={<CheckCircle2 />} label="Sold" value={stats.sold} tone="green" />
        <Stat icon={<Clock />} label="Pending orders" value={stats.pendingOrders} tone="accent" />
        <Stat icon={<Wallet />} label="Inventory value" value={formatPrice(stats.inventoryValue)} tone="brand" />
        <Stat icon={<TrendingUp />} label="Revenue" value={formatPrice(stats.revenue)} tone="green" />
      </div>

      {/* Recent orders */}
      <div className="mt-8 rounded-2xl border border-sand bg-white">
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <h2 className="font-semibold text-ink">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">
            No orders yet.
          </p>
        ) : (
          <ul className="divide-y divide-sand">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {o.buyerName}
                    <span className="ml-2 font-normal text-muted">
                      {o.items.length} {o.items.length === 1 ? "item" : "items"}
                    </span>
                  </p>
                  <p className="text-xs text-muted">{timeAgo(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-brand-700">
                    {formatPrice(o.subtotal)}
                  </span>
                  <OrderStatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: "brand" | "amber" | "green" | "accent";
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber/10 text-amber",
    green: "bg-green-100 text-green-700",
    accent: "bg-accent-50 text-accent-600",
  };
  return (
    <div className="rounded-2xl border border-sand bg-white p-5">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]} [&>svg]:h-5 [&>svg]:w-5`}
      >
        {icon}
      </span>
      <p className="mt-3 font-display text-2xl font-semibold text-ink">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
