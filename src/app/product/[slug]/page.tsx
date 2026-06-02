import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  Ruler,
  Tag,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { formatPrice, storeConfig } from "@/lib/config";
import { categoryName } from "@/lib/categories";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductActions } from "@/components/ProductActions";
import { ProductCard } from "@/components/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Not found" };
  return {
    title: product.title,
    description: product.description ?? undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round((1 - product.price / product.comparePrice) * 100)
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/shop?category=${product.category}`} className="hover:text-brand-600">
          {categoryName(product.category)}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="truncate text-ink/70">{product.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-12">
        <ProductGallery
          images={product.images}
          title={product.title}
          brand={product.brand}
        />

        <div>
          {product.brand && (
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
              {product.brand}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
            {product.title}
          </h1>

          {/* Price */}
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-semibold text-brand-700">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <>
                <span className="text-lg text-muted line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-sm font-bold text-accent-700">
                  Save {discount}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">{storeConfig.shipping.note}</p>

          {/* Quick badges */}
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {product.condition}
            </Badge>
            {product.laundered && (
              <Badge icon={<Sparkles className="h-3.5 w-3.5" />}>Laundered</Badge>
            )}
            {product.status === "available" ? (
              <Badge tone="green">Available</Badge>
            ) : product.status === "reserved" ? (
              <Badge tone="amber">Reserved</Badge>
            ) : (
              <Badge tone="muted">Sold</Badge>
            )}
          </div>

          {/* Specs */}
          <dl className="mt-6 divide-y divide-sand rounded-xl border border-sand bg-white">
            {product.size && <Spec icon={<Tag className="h-4 w-4" />} label="Size" value={product.size} />}
            {product.dimensions && (
              <Spec icon={<Ruler className="h-4 w-4" />} label="Measurements" value={`${product.dimensions} (inches, flat)`} />
            )}
            <Spec icon={<Tag className="h-4 w-4" />} label="Category" value={categoryName(product.category)} />
            <Spec
              icon={<AlertCircle className="h-4 w-4" />}
              label="Issue"
              value={product.issue ?? "None"}
            />
          </dl>

          {product.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-ink/80">
              {product.description}
            </p>
          )}

          <div className="mt-7">
            <ProductActions product={product} />
          </div>

          <p className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-700">
            {storeConfig.reservationPolicy}
          </p>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-semibold text-brand-700">
            You might also like
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Spec({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
      <dt className="flex items-center gap-2 text-muted">
        {icon} {label}
      </dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function Badge({
  children,
  icon,
  tone = "brand",
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "brand" | "green" | "amber" | "muted";
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber/10 text-amber",
    muted: "bg-sand text-muted",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
