import "server-only";
import type { Product } from "./types";
import { mockProducts } from "./mock-data";
import { isSupabaseConfigured } from "./supabase/client";
import { createClient } from "./supabase/server";

export type SortKey = "newest" | "price-asc" | "price-desc";

export interface ProductQuery {
  search?: string;
  category?: string;
  sizes?: string[];
  conditions?: string[];
  /** Include sold/reserved items? Defaults to showing all but sorting sold last. */
  sort?: SortKey;
  featuredOnly?: boolean;
  limit?: number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToProduct(r: any): Product {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    brand: r.brand,
    description: r.description,
    category: r.category,
    size: r.size,
    dimensions: r.dimensions,
    condition: r.condition,
    issue: r.issue,
    price: Number(r.price),
    comparePrice: r.compare_price != null ? Number(r.compare_price) : null,
    images: r.images ?? [],
    status: r.status,
    laundered: r.laundered ?? false,
    featured: r.featured ?? false,
    createdAt: r.created_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Pure filter+sort applied to an in-memory list (used for both DB + mock). */
function refine(list: Product[], q: ProductQuery): Product[] {
  let items = [...list];

  if (q.featuredOnly) items = items.filter((p) => p.featured);

  if (q.category) items = items.filter((p) => p.category === q.category);

  if (q.sizes?.length)
    items = items.filter((p) => p.size && q.sizes!.includes(p.size));

  if (q.conditions?.length)
    items = items.filter((p) => q.conditions!.includes(p.condition));

  if (q.search) {
    const needle = q.search.toLowerCase();
    items = items.filter((p) =>
      [p.title, p.brand, p.description, p.category]
        .filter(Boolean)
        .some((f) => f!.toLowerCase().includes(needle))
    );
  }

  const rank = (p: Product) => (p.status === "available" ? 0 : p.status === "reserved" ? 1 : 2);
  items.sort((a, b) => {
    // Always float available items above reserved/sold.
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    switch (q.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      default:
        return +new Date(b.createdAt) - +new Date(a.createdAt);
    }
  });

  return q.limit ? items.slice(0, q.limit) : items;
}

async function fetchAll(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return mockProducts;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return mockProducts;
    return data.map(rowToProduct);
  } catch {
    return mockProducts;
  }
}

export async function getProducts(q: ProductQuery = {}): Promise<Product[]> {
  return refine(await fetchAll(), q);
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const all = await fetchAll();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const all = await fetchAll();
  return all
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit);
}

/** Lightweight catalog snapshot for the AI chatbot to reason over. */
export async function getCatalogForChat(): Promise<Product[]> {
  return fetchAll();
}
