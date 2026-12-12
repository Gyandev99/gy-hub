import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction, slugifyText } from "@/lib/adminAudit";

const VALID_PRICING = ["FREE", "ONE_TIME", "SUBSCRIPTION", "FREEMIUM"];
const VALID_STATUS = ["DRAFT", "PUBLISHED", "ARCHIVED"];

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
    if (body.platform !== undefined) {
      updateData.platform = String(body.platform).trim();
    }
    if (body.version !== undefined) {
      updateData.version = String(body.version).trim();
    }
    if (body.changelog !== undefined) {
      updateData.changelog = body.changelog ? String(body.changelog).trim() : null;
    }
    if (VALID_PRICING.includes(body.pricingType)) {
      updateData.pricingType = body.pricingType;
    }
    if (body.priceInr !== undefined) {
      updateData.priceInr = Math.max(0, parseInt(body.priceInr || 0, 10));
    }
    if (body.priceUsd !== undefined) {
      updateData.priceUsd = Math.max(0, parseInt(body.priceUsd || 0, 10));
    }
    if (VALID_STATUS.includes(body.status)) {
      updateData.status = body.status;
    }
    if (body.isFeatured !== undefined) {
      updateData.isFeatured = Boolean(body.isFeatured);
    }
    if (body.categoryId) {
      updateData.categoryId = String(body.categoryId).trim();
    }
    if (body.projectId !== undefined) {
      updateData.projectId = body.projectId ? String(body.projectId).trim() : null;
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        project: true,
      },
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "UPDATE_PRODUCT",
      entityType: "Product",
      entityId: updated.id,
      details: `Updated product "${updated.name}" (${updated.status})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json(
      { error: "Failed to update product." },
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
    const deleted = await prisma.product.delete({ where: { id } });

    await logAdminAction({
      adminId: auth.user.id,
      action: "DELETE_PRODUCT",
      entityType: "Product",
      entityId: id,
      details: `Deleted product "${deleted.name}"`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ message: "Product deleted." });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}