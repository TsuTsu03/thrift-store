export type ProductCondition =
  | "Brand New"
  | "As New"
  | "Excellent"
  | "Good"
  | "Fair";

export type ProductStatus = "available" | "reserved" | "sold";

export interface Product {
  id: string;
  slug: string;
  title: string;
  brand: string | null;
  description: string | null;
  category: string;
  size: string | null;
  /** Flat measurements, e.g. "19 x 29.5" (pit-to-pit x length). */
  dimensions: string | null;
  condition: ProductCondition;
  /** Known flaw / issue, or null for "None". */
  issue: string | null;
  price: number;
  /** Optional original/strikethrough price to signal a deal. */
  comparePrice: number | null;
  images: string[];
  status: ProductStatus;
  laundered: boolean;
  featured: boolean;
  createdAt: string;
}

export type OrderStatus =
  | "pending" // buyer reserved, awaiting seller confirmation
  | "confirmed" // seller confirmed availability + total
  | "paid" // payment received
  | "shipped" // handed to courier / met up
  | "completed"
  | "cancelled";

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  image: string | null;
}

export interface Order {
  id: string;
  buyerName: string;
  buyerContact: string; // IG handle / mobile / messenger
  contactMethod: "instagram" | "messenger" | "phone" | "email";
  paymentMethod: "gcash" | "bank" | "cod";
  deliveryMethod: "ship" | "meetup";
  address: string | null;
  note: string | null;
  items: OrderItem[];
  subtotal: number;
  status: OrderStatus;
  createdAt: string;
}

export interface Category {
  slug: string;
  name: string;
  icon?: string;
}
