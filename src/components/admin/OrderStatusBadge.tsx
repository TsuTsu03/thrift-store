import type { OrderStatus } from "@/lib/types";

const styles: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-amber/15 text-amber" },
  confirmed: { label: "Confirmed", cls: "bg-brand-100 text-brand-700" },
  paid: { label: "Paid", cls: "bg-blue-100 text-blue-700" },
  shipped: { label: "Shipped", cls: "bg-indigo-100 text-indigo-700" },
  completed: { label: "Completed", cls: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", cls: "bg-sand text-muted" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
