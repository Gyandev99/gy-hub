import { Suspense } from "react";
import prisma from "@/lib/prisma";
import ProductsManager from "@/components/admin/ProductsManager";

async function ProductsDataLoader() {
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

  return (
    <ProductsManager
      initialProducts={products}
      categories={categories}
      projects={projects}
    />
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 text-center text-sm text-[#9CA3AF]">
          Loading products & software catalog...
        </div>
      }
    >
      <ProductsDataLoader />
    </Suspense>
  );
}