import Link from "next/link";
import { Crown, Download, Maximize2, Shield } from "lucide-react";

export default function WallpaperCard({ wallpaper }) {
  return (
    <article className="hub-card group overflow-hidden">
      {/* Visual Preview Container */}
      <div
        className={`relative aspect-[16/10] w-full bg-gradient-to-br ${wallpaper.gradientPreview} p-4`}
      >
        {/* Subtle decorative geometric orb */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(245,196,81,0.22),transparent_60%)]" />

        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between">
          {wallpaper.isPremium ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5C451] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#08090C] shadow">
              <Crown className="h-3 w-3" />
              PRO
            </span>
          ) : (
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold tracking-wide text-emerald-300 backdrop-blur-md">
              FREE
            </span>
          )}

          <span className="rounded-md border border-white/15 bg-[#08090C]/75 px-2 py-0.5 font-mono text-[11px] text-white/90 backdrop-blur-md">
            {wallpaper.aspectRatio} • {wallpaper.format}
          </span>
        </div>

        {/* Bottom Overlay Info */}
        <div className="absolute right-4 bottom-3 left-4 z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#08090C]/70 px-2 py-1 text-[11px] text-[#9CA3AF] backdrop-blur-md">
            <Shield className="h-3 w-3 text-[#F5C451]" />
            No Watermark
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#08090C]/80 text-white transition-colors group-hover:border-[#F5C451] group-hover:text-[#F5C451]">
            <Maximize2 className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Metadata & Action */}
      <div className="p-4">
        <p className="text-xs font-medium text-[#F5C451]">{wallpaper.category}</p>
        <h3 className="mt-1 truncate text-base font-bold text-white">
          {wallpaper.title}
        </h3>
        <p className="mt-1 font-mono text-xs text-[#9CA3AF]">
          {wallpaper.resolution}
        </p>

        <Link
          href={`/wallpapers?selected=${wallpaper.slug}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2 text-xs font-semibold text-white transition-all hover:border-[#F5C451] hover:bg-[#F5C451] hover:text-[#08090C]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{wallpaper.isPremium ? "Unlock 4K Download" : "Download Free"}</span>
        </Link>
      </div>
    </article>
  );
}