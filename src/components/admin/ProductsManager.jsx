"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Star,
  Package,
  CheckCircle2,
  AlertCircle,
  Tag,
  Cpu,
} from "lucide-react";

export default function ProductsManager({ initialProducts, categories, projects }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [platform, setPlatform] = useState("Windows 11 / 10 (64-bit)");
  const [version, setVersion] = useState("v1.0.0");
  const [pricingType, setPricingType] = useState("FREE");
  const [priceInr, setPriceInr] = useState("0");
  const [priceUsd, setPriceUsd] = useState("0");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  async function handleCreate(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryId,
          projectId: projectId || null,
          platform,
          version,
          pricingType,
          priceInr: pricingType === "FREE" ? 0 : Number(priceInr),
          priceUsd: pricingType === "FREE" ? 0 : Number(priceUsd),
          shortDescription,
          fullDescription: fullDescription || shortDescription,
          features: featuresText,
          externalUrl,
          status,
          isFeatured,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not create product." });
        setSubmitting(false);
        return;
      }

      setProducts([data.product, ...products]);
      setName("");
      setShortDescription("");
      setFullDescription("");
      setFeaturesText("");
      setExternalUrl("");
      setFeedback({ type: "success", text: `Product "${data.product.name}" published!` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while creating product." });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(product) {
    const nextStatus = product.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const { product: updated } = await res.json();
      setProducts(products.map((p) => (p.id === product.id ? updated : p)));
      router.refresh();
    }
  }

  async function toggleFeatured(product) {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !product.isFeatured }),
    });
    if (res.ok) {
      const { product: updated } = await res.json();
      setProducts(products.map((p) => (p.id === product.id ? updated : p)));
      router.refresh();
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete product "${product.name}" permanently?`)) {
      return;
    }
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts(products.filter((p) => p.id !== product.id));
      router.refresh();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Create Product Form */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#F5C451]" />
            <h2 className="text-lg font-bold text-white">Add Product / App / Tool</h2>
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Publish standalone software, Android APKs, AI tools, or paid digital kits.
          </p>

          {feedback.text && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                feedback.type === "error"
                  ? "border-red-500/30 bg-red-500/10 text-red-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {feedback.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., GY AI Thumbnail Studio"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Parent Project Hub
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  <option value="">Standalone (No Parent)</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Platform
                </label>
                <input
                  type="text"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="Android 10+ / Windows 11"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Release Version
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0.0"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                />
              </div>
            </div>

            {/* Pricing Configuration */}
            <div className="rounded-xl border border-white/[0.08] bg-[#111319] p-3.5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#F5C451] uppercase">
                  Monetization Model
                </label>
                <select
                  value={pricingType}
                  onChange={(e) => setPricingType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#151821] px-3 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  <option value="FREE">FREE (Zero Cost)</option>
                  <option value="FREEMIUM">FREEMIUM (Free Core + Pro Unlock)</option>
                  <option value="ONE_TIME">ONE-TIME PAID LICENSE</option>
                  <option value="SUBSCRIPTION">PRO SUBSCRIPTION ONLY</option>
                </select>
              </div>

              {pricingType !== "FREE" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#9CA3AF] uppercase">
                      Price India (INR ₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#151821] px-3 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#9CA3AF] uppercase">
                      Price Global (USD $)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#151821] px-3 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Short Description *
              </label>
              <textarea
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Clear summary displayed on marketplace cards..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Key Features (One per line)
              </label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder={"Offline AI processing\nInstant PDF report export\nZero ads or tracking"}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                External / Demo Link (Optional)
              </label>
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-white">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C451]"
                />
                <span>Featured on Homepage</span>
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#111319] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-4 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{submitting ? "Publishing Product..." : "Save & Publish Product"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right: Existing Products List */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#F5C451]" />
            <h2 className="text-lg font-bold text-white">
              Catalog Products ({products.length})
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl border border-white/[0.08] bg-[#111319] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-lg">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{prod.name}</h3>
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#9CA3AF]">
                        <Tag className="h-3 w-3 text-[#F5C451]" />
                        {prod.category?.name}
                      </span>
                      <span className="rounded-md bg-[#F5C451]/15 px-2 py-0.5 text-[11px] font-bold text-[#F5C451]">
                        {prod.pricingType === "FREE" || prod.priceInr === 0
                          ? "FREE"
                          : `₹${prod.priceInr} / $${prod.priceUsd}`}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                      {prod.shortDescription}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1">
                        <Cpu className="h-3.5 w-3.5 text-[#F5C451]" />
                        {prod.platform}
                      </span>
                      <span className="font-mono text-white/80">{prod.version}</span>
                      {prod.project && (
                        <span>Hub: {prod.project.name}</span>
                      )}
                    </div>
                  </div>

                  {/* Quick Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(prod)}
                      title="Toggle Featured"
                      className={`rounded-lg border p-2 transition-colors ${
                        prod.isFeatured
                          ? "border-[#F5C451]/40 bg-[#F5C451]/15 text-[#F5C451]"
                          : "border-white/10 bg-[#151821] text-[#9CA3AF] hover:text-white"
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(prod)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        prod.status === "PUBLISHED"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {prod.status}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(prod)}
                      title="Delete Product"
                      className="rounded-lg border border-white/10 bg-[#151821] p-2 text-[#9CA3AF] transition-colors hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}