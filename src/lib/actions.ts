"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "./supabase/client";
import { createClient } from "./supabase/server";
import type { BagItem } from "./store";
import type { OrderStatus, ProductStatus } from "./types";
import { slugify } from "./utils";

export interface ReservationInput {
  buyerName: string;
  buyerContact: string;
  contactMethod: "instagram" | "messenger" | "phone" | "email";
  paymentMethod: "gcash" | "bank" | "cod";
  deliveryMethod: "ship" | "meetup";
  address?: string;
  note?: string;
  items: BagItem[];
}

export interface ReservationResult {
  ok: boolean;
  orderId?: string;
  error?: string;
  demo?: boolean;
}

/**
 * Creates a reservation (order). The database claims every item and writes the
 * order in one transaction, or changes nothing. Without Supabase the call
 * succeeds in DEMO mode so the flow is fully clickable.
 */
export async function createReservation(
  input: ReservationInput
): Promise<ReservationResult> {
  if (!input.items.length) return { ok: false, error: "Your bag is empty." };
  if (!input.buyerName.trim() || !input.buyerContact.trim())
    return { ok: false, error: "Please enter your name and contact." };

  if (!isSupabaseConfigured()) {
    return { ok: true, orderId: `DEMO-${Date.now().toString(36)}`, demo: true };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reserve_items", {
    p_product_ids: input.items.map((i) => i.id),
    p_buyer_name: input.buyerName,
    p_buyer_contact: input.buyerContact,
    p_contact_method: input.contactMethod,
    p_payment_method: input.paymentMethod,
    p_delivery_method: input.deliveryMethod,
    p_address: input.address ?? null,
    p_note: input.note ?? null,
  });
  if (!error) return { ok: true, orderId: data };

  // P0001 marks the messages reserve_items() writes for buyers.
  if (error.code === "P0001") return { ok: false, error: error.message };
  console.error("reserve_items failed", error.code);
  return { ok: false, error: "We could not reserve your items. Please try again." };
}

/* ──────────────────────────────────────────────────────────────
   ADMIN MUTATIONS (require an authenticated seller via RLS)
   In demo mode they no-op so the UI is still explorable.
   ────────────────────────────────────────────────────────────── */

export interface ProductInput {
  id?: string;
  title: string;
  brand?: string;
  description?: string;
  category: string;
  size?: string;
  dimensions?: string;
  condition: string;
  issue?: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  status: ProductStatus;
  laundered: boolean;
  featured: boolean;
}

export interface MutationResult {
  ok: boolean;
  error?: string;
  demo?: boolean;
}

export async function saveProduct(input: ProductInput): Promise<MutationResult> {
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  if (input.price < 0) return { ok: false, error: "Price must be 0 or more." };
  if (!isSupabaseConfigured()) return { ok: true, demo: true };

  try {
    const supabase = await createClient();
    const row = {
      slug: slugify(input.title) || `item-${Date.now().toString(36)}`,
      title: input.title.trim(),
      brand: input.brand?.trim() || null,
      description: input.description?.trim() || null,
      category: input.category,
      size: input.size?.trim() || null,
      dimensions: input.dimensions?.trim() || null,
      condition: input.condition,
      issue: input.issue?.trim() || null,
      price: input.price,
      compare_price: input.comparePrice ?? null,
      images: input.images,
      status: input.status,
      laundered: input.laundered,
      featured: input.featured,
    };

    const { error } = input.id
      ? await supabase.from("products").update(row).eq("id", input.id)
      : await supabase.from("products").insert(row);
    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Save failed." };
  }
}

export async function deleteProduct(id: string): Promise<MutationResult> {
  if (!isSupabaseConfigured()) return { ok: true, demo: true };
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Delete failed." };
  }
}

export async function setProductStatus(
  id: string,
  status: ProductStatus
): Promise<MutationResult> {
  if (!isSupabaseConfigured()) return { ok: true, demo: true };
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("products")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Update failed." };
  }
}

export async function setOrderStatus(
  id: string,
  status: OrderStatus
): Promise<MutationResult> {
  if (!isSupabaseConfigured()) return { ok: true, demo: true };
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Update failed." };
  }
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = await createClient();
  await supabase.auth.signOut();
}
