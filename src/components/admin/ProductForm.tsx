"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Upload, X, ImagePlus } from "lucide-react";
import type { Product } from "@/lib/types";
import { categories, conditions } from "@/lib/categories";
import { saveProduct, type ProductInput } from "@/lib/actions";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ProductImage } from "@/components/ProductImage";
import { cn } from "@/lib/utils";

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const editing = Boolean(product);
  const configured = isSupabaseConfigured();

  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onUpload(files: FileList | null) {
    if (!files?.length) return;
    if (!configured) {
      setError("Image upload needs Supabase. Add an image URL instead for now.");
      return;
    }
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, file, { upsert: true });
      if (error) {
        setError(error.message);
        continue;
      }
      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }
    setImages((prev) => [...prev, ...uploaded]);
    setUploading(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const input: ProductInput = {
      id: product?.id,
      title: String(fd.get("title")),
      brand: String(fd.get("brand")),
      description: String(fd.get("description")),
      category: String(fd.get("category")),
      size: String(fd.get("size")),
      dimensions: String(fd.get("dimensions")),
      condition: String(fd.get("condition")),
      issue: String(fd.get("issue")),
      price: Number(fd.get("price")),
      comparePrice: fd.get("comparePrice")
        ? Number(fd.get("comparePrice"))
        : null,
      images,
      status: String(fd.get("status")) as Product["status"],
      laundered: fd.get("laundered") === "on",
      featured: fd.get("featured") === "on",
    };
    setLoading(true);
    const res = await saveProduct(input);
    setLoading(false);
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    } else {
      setError(res.error ?? "Save failed.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Main fields */}
      <div className="space-y-5 rounded-2xl border border-sand bg-white p-5">
        <Field label="Title" name="title" defaultValue={product?.title} required placeholder="Red Knitted Sweater" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Brand" name="brand" defaultValue={product?.brand ?? ""} placeholder="Lacoste" />
          <Select label="Category" name="category" defaultValue={product?.category ?? categories[0].slug}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Size" name="size" defaultValue={product?.size ?? ""} placeholder="S / M / 32" />
          <Field label="Measurements" name="dimensions" defaultValue={product?.dimensions ?? ""} placeholder="19 x 29.5" />
          <Select label="Condition" name="condition" defaultValue={product?.condition ?? "Good"}>
            {conditions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
        <Field label="Issue / flaw (leave blank if none)" name="issue" defaultValue={product?.issue ?? ""} placeholder="Minor fading on left cuff" />
        <div>
          <Label>Description</Label>
          <textarea
            name="description"
            defaultValue={product?.description ?? ""}
            rows={4}
            placeholder="Describe the fit, fabric, and any details buyers should know."
            className="mt-1.5 w-full resize-none rounded-xl border border-sand px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
          />
        </div>
      </div>

      {/* Sidebar: pricing, status, images */}
      <div className="space-y-5">
        <div className="space-y-4 rounded-2xl border border-sand bg-white p-5">
          <Field label="Price (₱)" name="price" type="number" min="0" defaultValue={product?.price ?? ""} required placeholder="1599" />
          <Field label="Compare-at price (optional)" name="comparePrice" type="number" min="0" defaultValue={product?.comparePrice ?? ""} placeholder="2000" />
          <Select label="Status" name="status" defaultValue={product?.status ?? "available"}>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </Select>
          <Toggle name="laundered" label="Freshly laundered" defaultChecked={product?.laundered} />
          <Toggle name="featured" label="Feature on homepage" defaultChecked={product?.featured} />
        </div>

        {/* Images */}
        <div className="rounded-2xl border border-sand bg-white p-5">
          <Label>Photos</Label>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {images.map((img, i) => (
              <div key={i} className="group relative">
                <ProductImage src={img} alt="" aspect="aspect-square" className="rounded-lg" />
                <button
                  type="button"
                  onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))}
                  className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label
              className={cn(
                "flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-sand text-muted transition-colors hover:border-brand-300 hover:text-brand-600",
                uploading && "pointer-events-none opacity-50"
              )}
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
              <span className="text-[10px]">Upload</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => onUpload(e.target.files)}
              />
            </label>
          </div>
          <AddByUrl onAdd={(url) => setImages((p) => [...p, url])} />
          {!configured && (
            <p className="mt-2 text-xs text-muted">
              Demo mode: upload is disabled. Paste an image URL to preview.
            </p>
          )}
        </div>

        {error && (
          <p className="rounded-lg bg-accent-50 px-3 py-2 text-sm text-accent-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {editing ? "Save changes" : "Publish product"}
        </button>
      </div>
    </form>
  );
}

function AddByUrl({ onAdd }: { onAdd: (url: string) => void }) {
  const [url, setUrl] = useState("");
  return (
    <div className="mt-2 flex gap-2">
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="…or paste image URL"
        className="min-w-0 flex-1 rounded-lg border border-sand px-3 py-1.5 text-xs outline-none focus:border-brand-300"
      />
      <button
        type="button"
        onClick={() => {
          if (url.trim()) {
            onAdd(url.trim());
            setUrl("");
          }
        }}
        className="rounded-lg bg-brand-100 px-3 text-xs font-medium text-brand-700 hover:bg-brand-200"
      >
        Add
      </button>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-medium text-ink/80">{children}</label>;
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  placeholder?: string;
  required?: boolean;
  min?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        name={name}
        type={type}
        min={min}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-xl border border-sand px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
      />
    </div>
  );
}

function Select({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1.5 w-full rounded-xl border border-sand bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-200"
      >
        {children}
      </select>
    </div>
  );
}

function Toggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span className="relative h-6 w-11 rounded-full bg-sand transition-colors peer-checked:bg-brand-500 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}
