import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Crown,
  Download,
  Image as ImageIcon,
  Package,
  Shield,
  Sparkles,
  ArrowRight,
  Clock,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/dashboard/LogoutButton";

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [activeSub, todayWallpaperDownloads, recentDownloads, paidOrders, freeProducts] =
    await Promise.all([
      prisma.subscription.findFirst({
        where: {
          userId: user.id,
          status: "ACTIVE",
          currentPeriodEnd: { gt: new Date() },
        },
        include: { plan: true },
      }),
      prisma.downloadLog.count({
        where: {
          userId: user.id,
          wallpaperId: { not: null },
          createdAt: { gte: startOfDay },
        },
      }),
      prisma.downloadLog.findMany({
        where: { userId: user.id },
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          wallpaper: { select: { title: true, resolution: true, slug: true } },
          product: { select: { name: true, version: true, slug: true } },
        },
      }),
      prisma.order.findMany({
        where: { userId: user.id, status: "PAID" },
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.product.findMany({
        where: { status: "PUBLISHED", pricingType: "FREE" },
        take: 4,
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const dailyLimit =
    user.role === "ADMIN" ? "Unlimited" : activeSub?.plan?.dailyDownloadLimit || 5;
  const planName =
    user.role === "ADMIN"
      ? "Administrator Pass"
      : activeSub?.plan?.name || "Free Explorer";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Member Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-[#151821] via-[#111319] to-[#151821] p-7 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3 py-1 text-xs font-semibold text-[#F5C451]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>GY HUB Member Vault</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            Welcome, <span className="text-[#F5C451]">{user.name}</span>
          </h1>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {user.email} • Region: {user.countryCode}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C451] px-4 py-2 text-xs font-bold text-[#08090C] hover:bg-[#FFD46B]"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Open Admin Panel</span>
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      {/* Account KPIs */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="hub-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase">
              Active Membership
            </span>
            <Crown className="h-4 w-4 text-[#F5C451]" />
          </div>
          <div className="mt-3 text-xl font-extrabold text-white">{planName}</div>
          {!activeSub && user.role !== "ADMIN" && (
            <Link
              href="/pricing"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#F5C451] hover:underline"
            >
              <span>Upgrade to Pro</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>

        <div className="hub-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase">
              Today&apos;s 4K Wallpaper Quota
            </span>
            <ImageIcon className="h-4 w-4 text-[#F5C451]" />
          </div>
          <div className="mt-3 text-xl font-extrabold text-white">
            {todayWallpaperDownloads} / {dailyLimit}
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">Resets every 24 hours</p>
        </div>

        <div className="hub-card p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase">
              Purchased Licenses
            </span>
            <Package className="h-4 w-4 text-[#F5C451]" />
          </div>
          <div className="mt-3 text-xl font-extrabold text-white">
            {paidOrders.length} Orders
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">Lifetime account access</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Download History */}
        <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 text-[#F5C451]" />
              <h2 className="text-lg font-bold text-white">Recent Download Activity</h2>
            </div>
            <Link
              href="/wallpapers"
              className="text-xs font-semibold text-[#F5C451] hover:underline"
            >
              Browse Vault
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/[0.08]">
            {recentDownloads.length === 0 ? (
              <p className="py-6 text-sm text-[#9CA3AF]">
                No downloads recorded yet. Explore 4K wallpapers or free software tools to get started.
              </p>
            ) : (
              recentDownloads.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-white">
                      {item.wallpaper?.title || item.product?.name || "GY HUB Asset"}
                    </p>
                    <p className="text-[#9CA3AF]">
                      {item.wallpaper
                        ? `4K Wallpaper (${item.wallpaper.resolution})`
                        : `Software Release (${item.product?.version || "v1.0"})`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[#9CA3AF]">
                    <Clock className="h-3 w-3" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Ready-to-Use Free Releases */}
        <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Free Member Software</h2>
            <Link
              href="/projects"
              className="text-xs font-semibold text-[#F5C451] hover:underline"
            >
              All Releases
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {freeProducts.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#111319] p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-white">{prod.name}</p>
                  <p className="text-xs text-[#9CA3AF]">
                    {prod.platform} • {prod.version}
                  </p>
                </div>
                <Link
                  href={`/projects/${prod.slug}`}
                  className="rounded-lg bg-[#F5C451] px-3 py-1.5 text-xs font-bold text-[#08090C] hover:bg-[#FFD46B]"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Loading your GY HUB dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}