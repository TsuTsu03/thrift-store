"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "./ProductImage";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  title,
  brand,
}: {
  images: string[];
  title: string;
  brand: string | null;
}) {
  const list = images.length ? images : [""];
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);

  const count = list.length;
  const go = (i: number) => setActive((i + count) % count);
  const next = () => go(active + 1);
  const prev = () => go(active - 1);

  // Keyboard arrows
  useEffect(() => {
    if (count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, count]);

  return (
    <div>
      {/* Main stage — swipeable carousel */}
      <div
        className="group relative overflow-hidden rounded-2xl"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (dx > 40) prev();
          else if (dx < -40) next();
          touchX.current = null;
        }}
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {list.map((img, i) => (
            <div key={i} className="w-full shrink-0">
              <ProductImage
                src={img || null}
                alt={`${title} — photo ${i + 1}`}
                brand={brand}
                aspect="aspect-[4/5]"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition-all hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition-all hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Counter */}
            <span className="absolute right-3 top-3 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
              {active + 1}/{count}
            </span>

            {/* Dots */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {list.map((_, i) => (
                <button
                  key={i}
                  onClick={() => go(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  className={cn(
                    "h-1.5 rounded-full bg-white transition-all",
                    i === active ? "w-5 opacity-100" : "w-1.5 opacity-60"
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {list.map((img, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              className={cn(
                "w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition-all",
                i === active
                  ? "ring-brand-500"
                  : "opacity-70 ring-transparent hover:opacity-100"
              )}
            >
              <ProductImage
                src={img || null}
                alt={`${title} thumbnail ${i + 1}`}
                brand={brand}
                aspect="aspect-square"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
