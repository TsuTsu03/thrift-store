import type { Metadata } from "next";
import { getOrders } from "@/lib/orders";
import { AdminOrderList } from "@/components/admin/AdminOrderList";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-700">
        Orders
      </h1>
      <p className="text-sm text-muted">
        {orders.length} reservation{orders.length === 1 ? "" : "s"}
      </p>
      <div className="mt-6">
        <AdminOrderList orders={orders} />
      </div>
    </div>
  );
}
