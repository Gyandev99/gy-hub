"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Crown,
  Flame,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const WALLPAPER_CATEGORIES = [
  "Cyberpunk & Neon",
  "Spiritual & Calm",
  "AMOLED Dark",
  "Minimalist",
  "Nature 4K",
  "Abstract Gold",
];

export default function WallpapersManager({ initialWallpapers }) {
  const router = useRouter();
  const [wallpapers, setWallpapers] = useState(initialWallpapers);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(WALLPAPER_CATEGORIES[0]);
  const [deviceType, setDeviceType] = useState("DESKTOP");
  const [resolution, setResolution] = useState("3840x2160");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [previewUrl, setPreviewUrl] = useState("");
  const [privateFileKey, setPrivateFileKey] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [description, setDescription] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [isTrending, setIsTrending] = useState(true);
  const [status, setStatus] = useState("PUBLISHED");

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  function handleDeviceChange(nextDevice) {
    setDeviceType(nextDevice);
    if (nextDevice === "MOBILE") {
      setResolution("2160x3840");
      setAspectRatio("9:16");
    } else if (nextDevice === "ULTRAWIDE") {
      setResolution("5120x2160");
      setAspectRatio("21:9");
    } else {
      setResolution("3840x2160");
      setAspectRatio("16:9");
    }
  }
  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback({ type: "", text: "" });
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "File upload failed." });
        return;
      }

      setPreviewUrl(data.url);
      setPrivateFileKey(data.fileKey);
      if (data.dimensions) setResolution(data.dimensions);
      setFeedback({ type: "success", text: "Wallpaper file uploaded! Now click Publish." });
    } catch {
      setFeedback({ type: "error", text: "Network error while uploading file." });
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/wallpapers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          deviceType,
          resolution,
          aspectRatio,
          previewUrl,
          privateFileKey: privateFileKey || previewUrl,
          tags: tagsText,
          description,
          isPremium,
          isTrending,
          status,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Failed to add wallpaper." });
        setSubmitting(false);
        return;
      }

      setWallpapers([data.wallpaper, ...wallpapers]);
      setTitle("");
      setPreviewUrl("");
      setPrivateFileKey("");
      setTagsText("");
      setDescription("");
      setFeedback({ type: "success", text: `Wallpaper "${data.wallpaper.title}" published!` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving wallpaper." });
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePremium(wp) {
    const res = await fetch(`/api/admin/wallpapers/${wp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPremium: !wp.isPremium }),
    });
    if (res.ok) {
      const { wallpaper: updated } = await res.json();
      setWallpapers(wallpapers.map((item) => (item.id === wp.id ? updated : item)));
      router.refresh();
    }
  }

  async function toggleTrending(wp) {
    const res = await fetch(`/api/admin/wallpapers/${wp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTrending: !wp.isTrending }),
    });
    if (res.ok) {
      const { wallpaper: updated } = await res.json();
      setWallpapers(wallpapers.map((item) => (item.id === wp.id ? updated : item)));
      router.refresh();
    }
  }

  async function handleDelete(wp) {
    if (!window.confirm(`Delete wallpaper "${wp.title}"?`)) return;
    const res = await fetch(`/api/admin/wallpapers/${wp.id}`, { method: "DELETE" });
    if (res.ok) {
      setWallpapers(wallpapers.filter((item) => item.id !== wp.id));
      router.refresh();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Add Wallpaper Form */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#F5C451]" />
            <h2 className="text-lg font-bold text-white">Add 4K AI Wallpaper</h2>
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Publish watermark-free desktop, mobile, or ultrawide artwork to the vault.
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
                Wallpaper Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Golden Sovereign Pyramid 4K"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  {WALLPAPER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Device Format
                </label>
                <select
                  value={deviceType}
                  onChange={(e) => handleDeviceChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  <option value="DESKTOP">Desktop (16:9)</option>
                  <option value="MOBILE">Mobile (9:16)</option>
                  <option value="ULTRAWIDE">Ultrawide (21:9)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Resolution
                </label>
                <input
                  type="text"
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Aspect Ratio
                </label>
                <input
                  type="text"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Select Wallpaper Photo (Device / Drive)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                disabled={uploading}
                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-xs text-[#9CA3AF] file:mr-3 file:rounded-lg file:border-0 file:bg-[#F5C451] file:px-3.5 file:py-1.5 file:text-xs file:font-bold file:text-[#08090C] hover:file:bg-[#FFD46B] disabled:opacity-60"
              />
              {uploading && (
                <p className="mt-1.5 text-xs font-medium text-[#F5C451]">
                  Uploading wallpaper photo...
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Preview Image URL / Path *
              </label>
              <input
                type="text"
                required
                value={previewUrl}
                onChange={(e) => setPreviewUrl(e.target.value)}
                placeholder="/wallpapers/image.webp or https://..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Full-Resolution R2 Key / Download URL
              </label>
              <input
                type="text"
                value={privateFileKey}
                onChange={(e) => setPrivateFileKey(e.target.value)}
                placeholder="Leave blank to use Preview URL in dev mode"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="4k, gold, dark, minimalist, ai-art"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111319] p-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#F5C451]">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C451]"
                />
                <span>PRO Exclusive Wallpaper</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-white">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C451]"
                />
                <span>Trending Badge</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-4 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{submitting ? "Publishing..." : "Publish Wallpaper"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right: Wallpaper Vault Grid */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-[#F5C451]" />
            <h2 className="text-lg font-bold text-white">
              Wallpaper Vault ({wallpapers.length})
            </h2>
          </div>

          {wallpapers.length === 0 ? (
            <p className="mt-6 text-sm text-[#9CA3AF]">
              No wallpapers uploaded yet. Add your first 4K AI wallpaper using the form on the left!
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {wallpapers.map((wp) => (
                <div
                  key={wp.id}
                  className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111319]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#08090C]">
                    <img
                      src={wp.previewUrl}
                      alt={wp.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        wp.isPremium
                          ? "bg-[#F5C451] text-[#08090C]"
                          : "bg-emerald-500/90 text-white"
                      }`}
                    >
                      {wp.isPremium ? "PRO" : "FREE"}
                    </span>
                  </div>

                  <div className="p-3.5">
                    <h3 className="truncate text-sm font-bold text-white">{wp.title}</h3>
                    <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                      {wp.category} • {wp.resolution} ({wp.deviceType})
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                      <span className="text-[11px] text-[#9CA3AF]">
                        {wp.downloadCount} downloads
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => togglePremium(wp)}
                          title="Toggle Free / Pro"
                          className={`rounded-lg border p-1.5 ${
                            wp.isPremium
                              ? "border-[#F5C451]/40 bg-[#F5C451]/15 text-[#F5C451]"
                              : "border-white/10 text-[#9CA3AF] hover:text-white"
                          }`}
                        >
                          <Crown className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleTrending(wp)}
                          title="Toggle Trending"
                          className={`rounded-lg border p-1.5 ${
                            wp.isTrending
                              ? "border-orange-500/40 bg-orange-500/15 text-orange-400"
                              : "border-white/10 text-[#9CA3AF] hover:text-white"
                          }`}
                        >
                          <Flame className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(wp)}
                          title="Delete Wallpaper"
                          className="rounded-lg border border-white/10 p-1.5 text-[#9CA3AF] hover:border-red-500/40 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}