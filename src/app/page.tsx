import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Recycle,
  MessageCircle,
} from "lucide-react";
import { getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { categories } from "@/lib/categories";
import { storeConfig } from "@/lib/config";

export default async function HomePage() {
  const featured = await getProducts({ featuredOnly: true, limit: 4 });
  const fresh = await getProducts({ sort: "newest", limit: 8 });

  return (
    <div>
      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-cream to-sand" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
              <Recycle className="h-3.5 w-3.5" /> Sustainable · Pre-loved · Authentic
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-brand-800 sm:text-5xl lg:text-6xl">
              {storeConfig.tagline}
            </h1>
            <p className="mt-4 max-w-md text-base text-muted">
              {storeConfig.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-600 hover:shadow-md"
              >
                Shop the Drop <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-brand-300 px-6 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                How it Works
              </Link>
            </div>
          </div>

          {/* Hero collage from featured */}
          <div className="grid grid-cols-2 gap-3">
            {featured.slice(0, 4).map((p, i) => (
              <Link
                key={p.id}
                href={`/product/${p.slug}`}
                className={`block overflow-hidden rounded-2xl shadow-sm transition-transform hover:scale-[1.02] ${
                  i === 0 ? "mt-6" : i === 3 ? "-mt-6" : ""
                }`}
              >
                <div className="aspect-[4/5] bg-gradient-to-br from-brand-100 to-sand">
                  {p.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-brand-600/70">
                      <span className="font-display text-4xl font-semibold">
                        {(p.brand ?? p.title).charAt(0)}
                      </span>
                      <span className="mt-1 text-[10px] font-medium uppercase tracking-widest">
                        {p.brand}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Trust badges ───── */}
      <section className="border-y border-sand bg-white/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          <Trust icon={<ShieldCheck />} title="100% Authentic" sub="Every item verified" />
          <Trust icon={<Sparkles />} title="Freshly Laundered" sub="Clean & ready to wear" />
          <Trust icon={<Truck />} title="Nationwide Shipping" sub="J&T, LBC & more" />
          <Trust icon={<MessageCircle />} title="AI + Human Help" sub="Answers in seconds" />
        </div>
      </section>

      {/* ───── Featured ───── */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-brand-700 sm:text-3xl">
                Staff Picks
              </h2>
              <p className="mt-1 text-sm text-muted">
                Hand-selected favourites from this week&apos;s drop.
              </p>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ───── Categories ───── */}
      <section className="bg-brand-50/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="mb-7 font-display text-2xl font-semibold text-brand-700 sm:text-3xl">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop?category=${c.slug}`}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-sand bg-white p-5 text-center transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-sm"
              >
                <span className="text-3xl transition-transform group-hover:scale-110">
                  {c.icon}
                </span>
                <span className="text-xs font-medium text-ink/80">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Fresh arrivals ───── */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold text-brand-700 sm:text-3xl">
            Just In
          </h2>
          <Link
            href="/shop"
            className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {fresh.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Trust({
  icon,
  title,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-muted">{sub}</p>
      </div>
    </div>
  );
}
