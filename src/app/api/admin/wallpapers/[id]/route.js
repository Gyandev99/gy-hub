import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction } from "@/lib/adminAudit";

export async function PATCH(request, context) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updateData = {};
    if (body.isPremium !== undefined) updateData.isPremium = Boolean(body.isPremium);
    if (body.isTrending !== undefined) updateData.isTrending = Boolean(body.isTrending);
    if (body.isFeatured !== undefined) updateData.isFeatured = Boolean(body.isFeatured);
    if (["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status)) {
      updateData.status = body.status;
    }

    const updated = await prisma.wallpaper.update({
      where: { id },
      data: updateData,
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "UPDATE_WALLPAPER",
      entityType: "Wallpaper",
      entityId: updated.id,
      details: `Updated wallpaper "${updated.title}"`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ wallpaper: updated });
  } catch (error) {
    console.error("Update wallpaper error:", error);
    return NextResponse.json(
      { error: "Failed to update wallpaper." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const deleted = await prisma.wallpaper.delete({ where: { id } });

    await logAdminAction({
      adminId: auth.user.id,
      action: "DELETE_WALLPAPER",
      entityType: "Wallpaper",
      entityId: id,
      details: `Deleted wallpaper "${deleted.title}"`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ message: "Wallpaper deleted." });
  } catch (error) {
    console.error("Delete wallpaper error:", error);
    return NextResponse.json(
      { error: "Failed to delete wallpaper." },
      { status: 500 }
    );
  }
}