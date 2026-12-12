import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction, slugifyText } from "@/lib/adminAudit";

const VALID_DEVICES = ["DESKTOP", "MOBILE", "ULTRAWIDE"];
const VALID_STATUS = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const wallpapers = await prisma.wallpaper.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ wallpapers });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const baseSlug = slugifyText(body.slug || title);
    const description = body.description ? String(body.description).trim() : null;
    const category = String(body.category || "Cyberpunk & Neon").trim();
    const resolution = String(body.resolution || "3840x2160").trim();
    const aspectRatio = String(body.aspectRatio || "16:9").trim();
    const fileFormat = String(body.fileFormat || "PNG").trim().toUpperCase();
    const deviceType = VALID_DEVICES.includes(body.deviceType)
      ? body.deviceType
      : "DESKTOP";
    const previewUrl = String(body.previewUrl || "").trim();
    const privateFileKey = String(body.privateFileKey || previewUrl).trim();
    const isPremium = Boolean(body.isPremium);
    const isTrending = Boolean(body.isTrending);
    const isFeatured = Boolean(body.isFeatured);
    const status = VALID_STATUS.includes(body.status) ? body.status : "PUBLISHED";

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    if (title.length < 2 || !baseSlug || !previewUrl) {
      return NextResponse.json(
        { error: "Title and Preview Image URL are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.wallpaper.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.wallpaper.create({
      data: {
        title,
        slug,
        description,
        category,
        tags,
        resolution,
        aspectRatio,
        fileFormat,
        deviceType,
        previewUrl,
        privateFileKey,
        isPremium,
        isTrending,
        isFeatured,
        status,
      },
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "CREATE_WALLPAPER",
      entityType: "Wallpaper",
      entityId: created.id,
      details: `Added wallpaper "${created.title}" (${created.isPremium ? "PRO" : "FREE"})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ wallpaper: created }, { status: 201 });
  } catch (error) {
    console.error("Create wallpaper error:", error);
    return NextResponse.json(
      { error: "Failed to publish wallpaper." },
      { status: 500 }
    );
  }
}