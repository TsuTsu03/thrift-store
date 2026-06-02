"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  src: string | null | undefined;
  alt: string;
  brand?: string | null;
  className?: string;
  /** Tailwind aspect ratio class, defaults to portrait apparel ratio. */
  aspect?: string;
  priority?: boolean;
}

/**
 * Shows the product photo when available; otherwise a tasteful branded
 * placeholder (soft sage gradient + brand monogram). Also falls back to
 * the placeholder if an image URL fails to load.
 */
export function ProductImage({
  src,
  alt,
  brand,
  className,
  aspect = "aspect-[4/5]",
  priority,
}: Props) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  const monogram = (brand ?? alt ?? "•").trim().charAt(0).toUpperCase();

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-sand",
        aspect,
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-sand">
          <div className="flex flex-col items-center gap-2 text-brand-600/70">
            <span className="font-display text-5xl font-semibold">
              {monogram}
            </span>
            <span className="px-4 text-center text-[11px] font-medium uppercase tracking-widest">
              {brand ?? "Photo soon"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
