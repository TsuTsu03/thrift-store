import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-brand-600"
      >
        <ChevronLeft className="h-4 w-4" /> Products
      </Link>
      <h1 className="mb-6 font-display text-2xl font-semibold text-brand-700">
        Add a product
      </h1>
      <ProductForm />
    </div>
  );
}
