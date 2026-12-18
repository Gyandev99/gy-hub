import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";

export async function POST(request, context) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    const body = await request.json().catch(() => ({}));
    const requestedFormat = String(body?.format || "").toLowerCase();
    const allowedFormats = ["png", "jpg", "webp"];

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to download watermark-free 4K wallpapers." },
        { status: 401 }
      );
    }

    const wallpaper = await prisma.wallpaper.findUnique({
      where: { id },
    });

    if (!wallpaper || (wallpaper.status !== "PUBLISHED" && user.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Wallpaper not found or unavailable." },
        { status: 404 }
      );
    }

    // Check active subscription for Pro access & daily quota
    const activeSub = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        currentPeriodEnd: { gt: new Date() },
      },
      include: { plan: true },
    });

    const isAdmin = user.role === "ADMIN";
    const hasProAccess = isAdmin || Boolean(activeSub?.plan?.includesWallpapers);

    if (wallpaper.isPremium && !hasProAccess) {
      return NextResponse.json(
        {
          error:
            "This 4K Pro wallpaper requires an active GY HUB Pro membership.",
        },
        { status: 403 }
      );
    }

    // Enforce daily download limit (5/day for Free, plan limit for Pro, unlimited for Admin)
    if (!isAdmin) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const todayDownloads = await prisma.downloadLog.count({
        where: {
          userId: user.id,
          wallpaperId: { not: null },
          createdAt: { gte: startOfDay },
        },
      });

      const dailyLimit = activeSub?.plan?.dailyDownloadLimit || 5;

      if (todayDownloads >= dailyLimit) {
        return NextResponse.json(
          {
            error: `Daily download limit reached (${dailyLimit}/${dailyLimit} used today). Upgrade to Pro for higher limits.`,
          },
          { status: 429 }
        );
      }
    }

    const ipAddress = getClientIp(request);
    const userAgent = request.headers.get("user-agent")?.slice(0, 255) || null;

    await Promise.all([
      prisma.wallpaper.update({
        where: { id: wallpaper.id },
        data: { downloadCount: { increment: 1 } },
      }),
      prisma.downloadLog.create({
        data: {
          userId: user.id,
          wallpaperId: wallpaper.id,
          ipAddress,
          userAgent,
        },
      }),
    ]);

    // In production with Cloudflare R2, privateFileKey resolves to a signed URL.
    // If privateFileKey is already an HTTPS URL (or fallback previewUrl), return it directly.
    const downloadUrl = wallpaper.privateFileKey?.startsWith("http")
      ? wallpaper.privateFileKey
      : wallpaper.previewUrl;

    const defaultFormat = (wallpaper.fileFormat || "webp").toLowerCase();
    const finalFormat = allowedFormats.includes(requestedFormat)
      ? requestedFormat
      : allowedFormats.includes(defaultFormat)
        ? defaultFormat
        : "webp";

    return NextResponse.json({
      downloadUrl,
      format: finalFormat,
      filename: `${wallpaper.slug}-${wallpaper.resolution}.${finalFormat}`,
    });
  } catch (error) {
    console.error("Wallpaper download API error:", error);
    return NextResponse.json(
      { error: "Failed to prepare wallpaper download." },
      { status: 500 }
    );
  }
}