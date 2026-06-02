import type { Category } from "./types";

/** Categories shown in nav + filters. Edit to match the store's inventory. */
export const categories: Category[] = [
  { slug: "tops", name: "Tops & Tees", icon: "👕" },
  { slug: "polos", name: "Polos", icon: "🩳" },
  { slug: "knitwear", name: "Knitwear & Sweaters", icon: "🧶" },
  { slug: "jackets", name: "Jackets & Outerwear", icon: "🧥" },
  { slug: "bottoms", name: "Bottoms", icon: "👖" },
  { slug: "shoes", name: "Shoes", icon: "👟" },
  { slug: "bags", name: "Bags & Accessories", icon: "👜" },
];

export const conditions = [
  "Brand New",
  "As New",
  "Excellent",
  "Good",
  "Fair",
] as const;

export const sizes = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"] as const;

export function categoryName(slug: string): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}
