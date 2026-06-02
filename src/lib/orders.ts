import "server-only";
import type { Order } from "./types";
import { isSupabaseConfigured } from "./supabase/client";
import { createClient } from "./supabase/server";
import { getProducts } from "./data";

/** Demo orders so the admin looks alive before Supabase is connected. */
const mockOrders: Order[] = [
  {
    id: "DEMO-1042",
    buyerName: "Maria Santos",
    buyerContact: "@maria.santos",
    contactMethod: "instagram",
    paymentMethod: "gcash",
    deliveryMethod: "ship",
    address: "123 Mabini St, Makati City",
    note: "Please pack carefully 🙏",
    items: [
      { productId: "demo-1", title: "Red Knitted Sweater", price: 1599, image: null },
    ],
    subtotal: 1599,
    status: "pending",
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "DEMO-1041",
    buyerName: "Josh Reyes",
    buyerContact: "0917 123 4567",
    contactMethod: "phone",
    paymentMethod: "cod",
    deliveryMethod: "meetup",
    address: null,
    note: null,
    items: [
      { productId: "demo-6", title: "501 Straight Jeans", price: 950, image: null },
    ],
    subtotal: 950,
    status: "confirmed",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
  {
    id: "DEMO-1040",
    buyerName: "Anna Cruz",
    buyerContact: "anna@email.com",
    contactMethod: "email",
    paymentMethod: "bank",
    deliveryMethod: "ship",
    address: "45 Rizal Ave, Quezon City",
    note: null,
    items: [
      { productId: "demo-10", title: "Reverse Weave Hoodie", price: 1100, image: null },
    ],
    subtotal: 1100,
    status: "shipped",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured()) return mockOrders;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map((o: any) => ({
      id: o.id,
      buyerName: o.buyer_name,
      buyerContact: o.buyer_contact,
      contactMethod: o.contact_method,
      paymentMethod: o.payment_method,
      deliveryMethod: o.delivery_method,
      address: o.address,
      note: o.note,
      items: (o.order_items ?? []).map((i: any) => ({
        productId: i.product_id,
        title: i.title,
        price: Number(i.price),
        image: i.image,
      })),
      subtotal: Number(o.subtotal),
      status: o.status,
      createdAt: o.created_at,
    }));
  } catch {
    return [];
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface DashboardStats {
  available: number;
  reserved: number;
  sold: number;
  pendingOrders: number;
  revenue: number;
  inventoryValue: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [products, orders] = await Promise.all([getProducts(), getOrders()]);
  const sold = products.filter((p) => p.status === "sold");
  return {
    available: products.filter((p) => p.status === "available").length,
    reserved: products.filter((p) => p.status === "reserved").length,
    sold: sold.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    revenue: orders
      .filter((o) => ["paid", "shipped", "completed"].includes(o.status))
      .reduce((s, o) => s + o.subtotal, 0),
    inventoryValue: products
      .filter((p) => p.status === "available")
      .reduce((s, p) => s + p.price, 0),
  };
}
