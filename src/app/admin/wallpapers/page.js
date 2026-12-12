import { Suspense } from "react";
import prisma from "@/lib/prisma";
import WallpapersManager from "@/components/admin/WallpapersManager";

async function WallpapersDataLoader() {
  const wallpapers = await prisma.wallpaper.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <WallpapersManager initialWallpapers={wallpapers} />;
}

export default function AdminWallpapersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 text-center text-sm text-[#9CA3AF]">
          Loading 4K wallpaper vault...
        </div>
      }
    >
      <WallpapersDataLoader />
    </Suspense>
  );
}