"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StoreChrome from "@/components/layout/StoreChrome";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/cursor/MagneticButton";

export default function NewProductPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    sizes: "",
    colors: "",
    stock: "0",
    imageUrl: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug,
        description: form.description,
        price_cents: Math.round(parseFloat(form.price || "0") * 100),
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
        stock: parseInt(form.stock, 10) || 0,
        images: form.imageUrl ? [form.imageUrl] : [],
      }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save product.");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <StoreChrome>
      <h1 className="mb-8 font-display text-4xl italic text-white">New Product</h1>

      <GlassCard strong className="max-w-xl p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          )}

          <Field label="Name">
            <input
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Slug">
            <input
              required
              value={form.slug}
              onChange={(e) => update("slug", e.target.value)}
              className="input"
              placeholder="aurora-silk-dress"
            />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="input"
              rows={3}
            />
          </Field>
          <Field label="Price (USD)">
            <input
              required
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Sizes (comma separated)">
            <input value={form.sizes} onChange={(e) => update("sizes", e.target.value)} className="input" />
          </Field>
          <Field label="Colors (comma separated)">
            <input value={form.colors} onChange={(e) => update("colors", e.target.value)} className="input" />
          </Field>
          <Field label="Stock">
            <input
              type="number"
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Image URL">
            <input value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} className="input" />
          </Field>

          <MagneticButton type="submit" className="w-full justify-center" disabled={saving}>
            {saving ? "Saving…" : "Create Product"}
          </MagneticButton>
        </form>
      </GlassCard>

      <style>{`.input { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.15); border-radius: 0.75rem; padding: 0.6rem 0.9rem; color: white; font-size: 0.9rem; }`}</style>
    </StoreChrome>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-widest text-white/40">{label}</span>
      {children}
    </label>
  );
}
