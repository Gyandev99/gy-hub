import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction, slugifyText } from "@/lib/adminAudit";

export async function PATCH(request, context) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updateData = {};
    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.slug !== undefined) updateData.slug = slugifyText(body.slug);
    if (body.shortDescription !== undefined) {
      updateData.shortDescription = String(body.shortDescription).trim();
    }
    if (body.fullDescription !== undefined) {
      updateData.fullDescription = String(body.fullDescription).trim();
    }
    if (body.websiteUrl !== undefined) {
      updateData.websiteUrl = body.websiteUrl ? String(body.websiteUrl).trim() : null;
    }
    if (["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status)) {
      updateData.status = body.status;
    }
    if (body.isFeatured !== undefined) {
      updateData.isFeatured = Boolean(body.isFeatured);
    }
    if (body.categoryId) {
      updateData.categoryId = String(body.categoryId).trim();
    }

    const updated = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        _count: { select: { products: true } },
      },
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "UPDATE_PROJECT",
      entityType: "Project",
      entityId: updated.id,
      details: `Updated project "${updated.name}"`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ project: updated });
  } catch (error) {
    console.error("Update project error:", error);
    return NextResponse.json(
      { error: "Failed to update project." },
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
    const deleted = await prisma.project.delete({ where: { id } });

    await logAdminAction({
      adminId: auth.user.id,
      action: "DELETE_PROJECT",
      entityType: "Project",
      entityId: id,
      details: `Deleted project "${deleted.name}"`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ message: "Project deleted." });
  } catch (error) {
    console.error("Delete project error:", error);
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}