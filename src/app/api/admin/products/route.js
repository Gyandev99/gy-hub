import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction, slugifyText } from "@/lib/adminAudit";

const VALID_PRICING = ["FREE", "ONE_TIME", "SUBSCRIPTION", "FREEMIUM"];
const VALID_STATUS = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [products, categories, projects] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        project: true,
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return NextResponse.json({ products, categories, projects });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slug = slugifyText(body.slug || name);
    const shortDescription = String(body.shortDescription || "").trim();
    const fullDescription = String(body.fullDescription || shortDescription).trim();
    const platform = String(body.platform || "Web / Cross-Platform").trim();
    const version = String(body.version || "v1.0.0").trim();
    const changelog = body.changelog ? String(body.changelog).trim() : null;
    const systemRequirements = body.systemRequirements
      ? String(body.systemRequirements).trim()
      : null;
    const externalUrl = body.externalUrl ? String(body.externalUrl).trim() : null;
    const privateFileKey = body.privateFileKey
      ? String(body.privateFileKey).trim()
      : null;
    const fileSizeLabel = body.fileSizeLabel
      ? String(body.fileSizeLabel).trim()
      : null;

    const pricingType = VALID_PRICING.includes(body.pricingType)
      ? body.pricingType
      : "FREE";
    const priceInr =
      pricingType === "FREE" ? 0 : Math.max(0, parseInt(body.priceInr || 0, 10));
    const priceUsd =
      pricingType === "FREE" ? 0 : Math.max(0, parseInt(body.priceUsd || 0, 10));

    const status = VALID_STATUS.includes(body.status) ? body.status : "DRAFT";
    const isFeatured = Boolean(body.isFeatured);
    const categoryId = String(body.categoryId || "").trim();
    const projectId = body.projectId ? String(body.projectId).trim() : null;

    const features = Array.isArray(body.features)
      ? body.features.map((f) => String(f).trim()).filter(Boolean)
      : String(body.features || "")
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean);

    if (name.length < 2 || !slug || !shortDescription || !categoryId) {
      return NextResponse.json(
        { error: "Product name, category, and short description are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A product with this URL slug already exists." },
        { status: 409 }
      );
    }

    const created = await prisma.product.create({
      data: {
        name,
        slug,
        shortDescription,
        fullDescription,
        platform,
        version,
        changelog,
        systemRequirements,
        features,
        pricingType,
        priceInr,
        priceUsd,
        externalUrl,
        privateFileKey,
        fileSizeLabel,
        status,
        isFeatured,
        categoryId,
        projectId: projectId || null,
      },
      include: {
        category: true,
        project: true,
      },
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "CREATE_PRODUCT",
      entityType: "Product",
      entityId: created.id,
      details: `Created product "${created.name}" (${created.pricingType} - ₹${created.priceInr})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}