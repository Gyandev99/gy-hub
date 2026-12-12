import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import WallpaperGalleryClient from "@/components/wallpapers/WallpaperGalleryClient";

export const metadata = {
  title: "4K & 8K Watermark-Free AI Wallpapers | GY HUB",
  description:
    "Download ultra-crisp, watermark-free AI desktop, mobile, and ultrawide wallpapers on GY HUB.",
};

async function WallpapersPageContent() {
  const [wallpapers, user] = await Promise.all([
    prisma.wallpaper.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isTrending: "desc" }, { createdAt: "desc" }],
    }),
    getCurrentUser(),
  ]);

  let hasProAccess = user?.role === "ADMIN";
  if (user && !hasProAccess) {
    const activeSub = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        currentPeriodEnd: { gt: new Date() },
      },
      include: { plan: true },
    });
    if (activeSub?.plan?.includesWallpapers) {
      hasProAccess = true;
    }
  }

  return (
    <WallpaperGalleryClient
      wallpapers={wallpapers}
      user={user}
      hasProAccess={hasProAccess}
    />
  );
}

export default function WallpapersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Loading 4K AI Wallpaper Vault...
        </div>
      }
    >
      <WallpapersPageContent />
    </Suspense>
  );
}