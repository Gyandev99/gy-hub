import { Suspense } from "react";
import Link from "next/link";
import { Layers, Sparkles, ArrowRight } from "lucide-react";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/ui/ProductCard";

async function CatalogContent({
  categorySlug = null,
  badgeText,
  title,
  highlight,
  subtitle,
}) {
  const whereClause = {
    status: "PUBLISHED",
    ...(categorySlug
      ? {
          category: {
            slug: categorySlug,
          },
        }
      : {}),
  };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: whereClause,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        category: true,
        project: true,
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#151821] via-[#111319] to-[#08090C] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3.5 py-1 text-xs font-semibold text-[#F5C451]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{badgeText}</span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {title} <span className="text-[#F5C451]">{highlight}</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          {subtitle}
        </p>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/projects"
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              !categorySlug
                ? "bg-[#F5C451] text-[#08090C]"
                : "border border-white/10 bg-[#08090C]/70 text-[#9CA3AF] hover:border-[#F5C451]/40 hover:text-white"
            }`}
          >
            All Releases
          </Link>
          {categories
            .filter((c) => c.slug !== "wallpapers")
            .map((cat) => {
              const href =
                cat.slug === "ai-tools"
                  ? "/ai-tools"
                  : cat.slug === "android-apps"
                    ? "/android-apps"
                    : cat.slug === "windows-software"
                      ? "/windows-software"
                      : "/projects";
              const active = categorySlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#F5C451] text-[#08090C]"
                      : "border border-white/10 bg-[#08090C]/70 text-[#9CA3AF] hover:border-[#F5C451]/40 hover:text-white"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
        </div>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#151821] p-12 text-center">
          <Layers className="mx-auto h-10 w-10 text-[#F5C451]" />
          <h2 className="mt-4 text-lg font-bold text-white">
            New Releases Coming Soon
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#9CA3AF]">
            No published tools are listed in this category yet. Explore all active GY HUB projects in the meantime.
          </p>
          <Link
            href="/projects"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F5C451] px-5 py-2.5 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B]"
          >
            <span>Browse All Projects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoryCatalogView(props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Loading GY HUB catalog...
        </div>
      }
    >
      <CatalogContent {...props} />
    </Suspense>
  );
}