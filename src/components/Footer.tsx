import Link from "next/link";
import { AtSign, Mail, MapPin, Phone } from "lucide-react";
import { storeConfig } from "@/lib/config";
import { categories } from "@/lib/categories";

export function Footer() {
  const { contact } = storeConfig;
  return (
    <footer className="mt-20 border-t border-sand bg-brand-700 text-brand-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <span className="font-display text-2xl font-semibold">
            {storeConfig.name}
          </span>
          <p className="mt-3 max-w-sm text-sm text-brand-100">
            {storeConfig.description}
          </p>
          <div className="mt-5 space-y-2 text-sm text-brand-100">
            {contact.location && (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {contact.location}
              </p>
            )}
            {contact.phone && (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> {contact.phone}
              </p>
            )}
            {contact.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> {contact.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-200">
            Shop
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/shop?category=${c.slug}`}
                  className="text-brand-100 transition-colors hover:text-white"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-200">
            Connect
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {contact.instagram && (
              <li>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-brand-100 transition-colors hover:text-white"
                >
                  <AtSign className="h-4 w-4" /> @{contact.instagram}
                </a>
              </li>
            )}
            <li>
              <Link
                href="/about"
                className="text-brand-100 transition-colors hover:text-white"
              >
                How it Works
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="text-brand-100 transition-colors hover:text-white"
              >
                Seller Login
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-600/60 py-5">
        <p className="px-4 text-center text-xs text-brand-200">
          © {new Date().getFullYear()} {storeConfig.name}. Pre-loved with care
          in the Philippines. 🌿
        </p>
      </div>
    </footer>
  );
}
