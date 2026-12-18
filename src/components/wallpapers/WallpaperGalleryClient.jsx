"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Crown,
  Download,
  Eye,
  Flame,
  Monitor,
  Smartphone,
  Sparkles,
  X,
  Lock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function WallpaperGalleryClient({ wallpapers, user, hasProAccess }) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedDevice, setSelectedDevice] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [activeWallpaper, setActiveWallpaper] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [selectedFormats, setSelectedFormats] = useState({});
  const [toast, setToast] = useState({ type: "", text: "" });

  const categories = useMemo(() => {
    const unique = new Set(wallpapers.map((w) => w.category));
    return ["ALL", ...Array.from(unique)];
  }, [wallpapers]);

  const filtered = useMemo(() => {
    return wallpapers.filter((wp) => {
      if (selectedCategory !== "ALL" && wp.category !== selectedCategory) return false;
      if (selectedDevice !== "ALL" && wp.deviceType !== selectedDevice) return false;
      if (tierFilter === "FREE" && wp.isPremium) return false;
      if (tierFilter === "PRO" && !wp.isPremium) return false;
      return true;
    });
  }, [wallpapers, selectedCategory, selectedDevice, tierFilter]);

  function getFormat(wp) {
    return (selectedFormats[wp.id] || wp.fileFormat || "webp").toLowerCase();
  }

  function setFormat(wpId, fmt) {
    setSelectedFormats((prev) => ({ ...prev, [wpId]: fmt }));
  }

  async function convertAndTriggerDownload(imageUrl, format, filename) {
    const mimeMap = {
      png: "image/png",
      jpg: "image/jpeg",
      webp: "image/webp",
    };
    const mimeType = mimeMap[format] || "image/webp";

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          if (format === "jpg") {
            ctx.fillStyle = "#000000";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                const fallback = document.createElement("a");
                fallback.href = imageUrl;
                fallback.download = filename;
                fallback.click();
                resolve();
                return;
              }
              const blobUrl = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = blobUrl;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
              resolve();
            },
            mimeType,
            0.95
          );
        } catch {
          const fallback = document.createElement("a");
          fallback.href = imageUrl;
          fallback.target = "_blank";
          fallback.download = filename;
          fallback.click();
          resolve();
        }
      };
      img.onerror = () => {
        const fallback = document.createElement("a");
        fallback.href = imageUrl;
        fallback.target = "_blank";
        fallback.download = filename;
        fallback.click();
        resolve();
      };
      img.src = imageUrl;
    });
  }

  async function handleDownload(wp) {
    const chosenFormat = getFormat(wp);
    setToast({ type: "", text: "" });
    setDownloadingId(wp.id);

    try {
      const res = await fetch(`/api/downloads/wallpaper/${wp.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format: chosenFormat }),
      });
      const data = await res.json();

      if (!res.ok) {
        setToast({
          type: "error",
          text: data.error || "Download restricted. Check your plan limits.",
        });
        setDownloadingId(null);
        return;
      }

      const finalFilename =
        data.filename || `${wp.slug}-${wp.resolution}.${chosenFormat}`;

      await convertAndTriggerDownload(
        data.downloadUrl,
        chosenFormat,
        finalFilename
      );

      setToast({
        type: "success",
        text: `Downloaded "${wp.title}" as ${chosenFormat.toUpperCase()} (${wp.resolution}) — Watermark-Free!`,
      });
    } catch {
      setToast({ type: "error", text: "Network error while preparing download." });
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#151821] via-[#111319] to-[#08090C] p-8 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3.5 py-1 text-xs font-semibold text-[#F5C451]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>100% Watermark-Free 4K & 8K AI Studio</span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ultra-Crisp <span className="text-[#F5C451]">AI Wallpapers</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#9CA3AF] sm:text-base">
              Curated desktop, mobile, and ultrawide wallpapers rendered with zero watermarks. Free members get 5 daily downloads; Pro unlocks the entire vault.
            </p>
          </div>

          {!hasProAccess && (
            <Link
              href="/pricing"
              className="gold-glow inline-flex items-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B]"
            >
              <Crown className="h-4 w-4" />
              <span>Unlock All Pro Wallpapers</span>
            </Link>
          )}
        </div>

        {/* Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 border-t border-white/[0.08] pt-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-[#F5C451] text-[#08090C]"
                    : "border border-white/10 bg-[#08090C]/70 text-[#9CA3AF] hover:text-white"
                }`}
              >
                {cat === "ALL" ? "All Styles" : cat}
              </button>
            ))}
          </div>

          {/* Device & Tier Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              aria-label="Filter by Device"
              className="rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-xs font-semibold text-white focus:border-[#F5C451] focus:outline-none"
            >
              <option value="ALL">All Devices</option>
              <option value="DESKTOP">Desktop (16:9)</option>
              <option value="MOBILE">Mobile (9:16)</option>
              <option value="ULTRAWIDE">Ultrawide (21:9)</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              aria-label="Filter by Access Tier"
              className="rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-xs font-semibold text-white focus:border-[#F5C451] focus:outline-none"
            >
              <option value="ALL">Free & Pro</option>
              <option value="FREE">Free Only</option>
              <option value="PRO">Pro Vault Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {toast.text && (
        <div
          className={`mt-6 flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
            toast.type === "error"
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === "error" ? (
              <AlertCircle className="h-5 w-5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          {toast.type === "error" && !user && (
            <Link
              href="/login"
              className="rounded-lg bg-[#F5C451] px-3 py-1.5 text-xs font-bold text-[#08090C]"
            >
              Sign In
            </Link>
          )}
        </div>
      )}

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#151821] p-12 text-center">
          <p className="text-base font-bold text-white">No wallpapers match this filter</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Try switching to &quot;All Styles&quot; or &quot;All Devices&quot;, or upload new 4K wallpapers from the Admin Panel.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((wp) => {
            const locked = wp.isPremium && !hasProAccess;
            return (
              <article
                key={wp.id}
                className="hub-card group overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden bg-[#08090C]">
                    <img
                      src={wp.previewUrl}
                      alt={wp.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {wp.isPremium ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F5C451] px-2.5 py-0.5 text-[11px] font-extrabold text-[#08090C]">
                          <Crown className="h-3 w-3" />
                          PRO
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          FREE
                        </span>
                      )}

                      {wp.isTrending && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#08090C]/80 px-2.5 py-0.5 text-[11px] font-semibold text-orange-400 backdrop-blur-md">
                          <Flame className="h-3 w-3" />
                          Trending
                        </span>
                      )}
                    </div>

                    {/* Preview Button Overlay */}
                    <button
                      type="button"
                      onClick={() => setActiveWallpaper(wp)}
                      aria-label={`Preview ${wp.title}`}
                      className="absolute right-3 bottom-3 rounded-xl border border-white/15 bg-[#08090C]/80 p-2.5 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 hover:border-[#F5C451] hover:text-[#F5C451]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                      <span>{wp.category}</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        {wp.deviceType === "MOBILE" ? (
                          <Smartphone className="h-3.5 w-3.5 text-[#F5C451]" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5 text-[#F5C451]" />
                        )}
                        {wp.resolution}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-white group-hover:text-[#F5C451]">
                      {wp.title}
                    </h3>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-white/[0.08] px-5 py-4">
                  {locked ? (
                    <Link
                      href={user ? "/pricing" : "/login"}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5C451]/40 bg-[#F5C451]/15 px-4 py-2.5 text-xs font-bold text-[#F5C451] transition-colors hover:bg-[#F5C451] hover:text-[#08090C]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>{user ? "Upgrade to Pro to Download" : "Sign In / Unlock Pro"}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <select
                        value={getFormat(wp)}
                        onChange={(e) => setFormat(wp.id, e.target.value)}
                        aria-label="Select Download Format"
                        className="rounded-xl border border-white/15 bg-[#111319] px-2.5 py-2.5 text-xs font-bold text-white uppercase focus:border-[#F5C451] focus:outline-none"
                      >
                        <option value="webp">WEBP</option>
                        <option value="png">PNG</option>
                        <option value="jpg">JPG</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDownload(wp)}
                        disabled={downloadingId === wp.id}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-4 py-2.5 text-xs font-bold text-[#08090C] transition-all hover:bg-[#FFD46B] disabled:opacity-60"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>
                          {downloadingId === wp.id
                            ? "Converting..."
                            : `Download ${getFormat(wp).toUpperCase()}`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {activeWallpaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActiveWallpaper(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-3xl border border-white/15 bg-[#151821] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveWallpaper(null)}
              aria-label="Close Preview"
              className="absolute top-4 right-4 z-10 rounded-full bg-black/70 p-2 text-white hover:text-[#F5C451]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="max-h-[70vh] overflow-hidden bg-[#08090C]">
              <img
                src={activeWallpaper.previewUrl}
                alt={activeWallpaper.title}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <h3 className="text-xl font-bold text-white">{activeWallpaper.title}</h3>
                <p className="text-xs text-[#9CA3AF]">
                  {activeWallpaper.category} • {activeWallpaper.resolution} • Aspect{" "}
                  {activeWallpaper.aspectRatio}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <select
                  value={getFormat(activeWallpaper)}
                  onChange={(e) => setFormat(activeWallpaper.id, e.target.value)}
                  aria-label="Select Modal Download Format"
                  className="rounded-xl border border-white/15 bg-[#111319] px-3 py-2.5 text-sm font-bold text-white uppercase focus:border-[#F5C451] focus:outline-none"
                >
                  <option value="webp">WEBP</option>
                  <option value="png">PNG</option>
                  <option value="jpg">JPG</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleDownload(activeWallpaper)}
                  disabled={downloadingId === activeWallpaper.id}
                  className="gold-glow inline-flex items-center gap-2 rounded-xl bg-[#F5C451] px-5 py-2.5 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingId === activeWallpaper.id
                      ? "Preparing..."
                      : `Download ${getFormat(activeWallpaper).toUpperCase()}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}