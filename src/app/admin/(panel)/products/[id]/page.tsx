import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getProducts } from "@/lib/data";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-brand-600"
      >
        <ChevronLeft className="h-4 w-4" /> Products
      </Link>
      <h1 className="mb-6 font-display text-2xl font-semibold text-brand-700">
        Edit “{product.title}”
      </h1>
      <ProductForm product={product} />
    </div>
  );
}
