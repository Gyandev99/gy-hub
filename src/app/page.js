import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Crown,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/ui/ProductCard";

async function LiveEcosystemShowcase() {
  const [featuredProducts, featuredWallpapers, stats] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: {
        category: true,
        project: true,
      },
    }),
    prisma.wallpaper.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isTrending: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    Promise.all([
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.product.count({ where: { status: "PUBLISHED" } }),
      prisma.wallpaper.count({ where: { status: "PUBLISHED" } }),
    ]),
  ]);

  const [publishedProjectsCount, publishedProductsCount, publishedWallpapersCount] =
    stats;

  return (
    <>
      {/* Live Ecosystem Metrics Bar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-white/10 bg-[#111319]/90 p-6 sm:grid-cols-4">
          <div className="text-center">
            <div className="text-2xl font-extrabold text-[#F5C451] sm:text-3xl">
              {publishedProjectsCount}+
            </div>
            <div className="mt-1 text-xs font-medium text-[#9CA3AF]">
              Active Project Hubs
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-extrabold text-white sm:text-3xl">
              {publishedProductsCount}+
            </div>
            <div className="mt-1 text-xs font-medium text-[#9CA3AF]">
              Software & Mobile Apps
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-extrabold text-[#F5C451] sm:text-3xl">
              {publishedWallpapersCount > 0 ? `${publishedWallpapersCount}+` : "4K/8K"}
            </div>
            <div className="mt-1 text-xs font-medium text-[#9CA3AF]">
              Watermark-Free Wallpapers
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-extrabold text-emerald-400 sm:text-3xl">
              100%
            </div>
            <div className="mt-1 text-xs font-medium text-[#9CA3AF]">
              Verified Clean Releases
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products & Software Section */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#F5C451] uppercase">
              <Layers className="h-4 w-4" />
              <span>Flagship Ecosystem Releases</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              Featured Tools, Apps & Software
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5C451] hover:underline"
          >
            <span>Explore Full Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4K AI Wallpaper Vault Preview */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#F5C451]/25 bg-gradient-to-br from-[#151821] via-[#111319] to-[#08090C] p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3.5 py-1 text-xs font-semibold text-[#F5C451]">
                <ImageIcon className="h-3.5 w-3.5" />
                <span>GY HUB Visual Studio</span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                Watermark-Free <span className="text-[#F5C451]">4K & 8K AI Wallpapers</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                Download crisp desktop, AMOLED mobile, and ultrawide wallpapers with zero watermarks. Free accounts get 5 daily downloads; Pro unlocks the entire vault.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/wallpapers"
                className="gold-glow inline-flex items-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B]"
              >
                <span>Browse Wallpaper Vault</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#151821] px-5 py-3 text-sm font-semibold text-white hover:border-[#F5C451]"
              >
                <Crown className="h-4 w-4 text-[#F5C451]" />
                <span>View Pro Plans</span>
              </Link>
            </div>
          </div>

          {featuredWallpapers.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {featuredWallpapers.map((wp) => (
                <Link
                  key={wp.id}
                  href="/wallpapers"
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#08090C]"
                >
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={wp.previewUrl}
                      alt={wp.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3.5">
                    <span className="truncate text-xs font-bold text-white group-hover:text-[#F5C451]">
                      {wp.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#9CA3AF]">
                      {wp.resolution}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/35 bg-[#F5C451]/10 px-4 py-1.5 text-xs font-semibold text-[#F5C451]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Your Digital World. All in One Hub.</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Next-Gen Software, AI Tools &{" "}
            <span className="text-[#F5C451]">4K Digital Assets</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
            Discover standalone Windows utilities, privacy-first Android apps, AI automation workflows, and watermark-free 4K wallpapers engineered inside the GY HUB ecosystem.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/projects"
              className="gold-glow inline-flex items-center gap-2 rounded-xl bg-[#F5C451] px-7 py-3.5 text-sm font-extrabold text-[#08090C] transition-all hover:bg-[#FFD46B]"
            >
              <span>Explore All Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/wallpapers"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#151821] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:border-[#F5C451]/50"
            >
              <ImageIcon className="h-4 w-4 text-[#F5C451]" />
              <span>4K Wallpapers</span>
            </Link>
          </div>

          {/* Trust Pills */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#F5C451]" />
              Privacy-First Local Architecture
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-[#F5C451]" />
              Instant Free & Pro Access
            </span>
          </div>
        </div>
      </section>

      {/* Live Database Sections */}
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-[#9CA3AF]">
            Loading live GY HUB ecosystem...
          </div>
        }
      >
        <LiveEcosystemShowcase />
      </Suspense>
    </div>
  );
}