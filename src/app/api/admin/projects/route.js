import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { logAdminAction, slugifyText } from "@/lib/adminAudit";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [projects, categories] = await Promise.all([
    prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: true,
        _count: { select: { products: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return NextResponse.json({ projects, categories });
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
    const websiteUrl = body.websiteUrl ? String(body.websiteUrl).trim() : null;
    const status = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status)
      ? body.status
      : "DRAFT";
    const isFeatured = Boolean(body.isFeatured);
    const categoryId = String(body.categoryId || "").trim();

    if (name.length < 2 || !slug || !shortDescription || !categoryId) {
      return NextResponse.json(
        { error: "Name, category, and short description are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.project.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A project with this URL slug already exists." },
        { status: 409 }
      );
    }

    const created = await prisma.project.create({
      data: {
        name,
        slug,
        shortDescription,
        fullDescription,
        websiteUrl,
        status,
        isFeatured,
        categoryId,
      },
      include: {
        category: true,
        _count: { select: { products: true } },
      },
    });

    await logAdminAction({
      adminId: auth.user.id,
      action: "CREATE_PROJECT",
      entityType: "Project",
      entityId: created.id,
      details: `Created project "${created.name}" (${created.status})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 }
    );
  }
}