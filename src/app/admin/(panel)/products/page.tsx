import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getProducts } from "@/lib/data";
import { AdminProductList } from "@/components/admin/AdminProductList";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getProducts();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-brand-700">
            Products
          </h1>
          <p className="text-sm text-muted">{products.length} items in catalog</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <div className="mt-6">
        <AdminProductList products={products} />
      </div>
    </div>
  );
}
