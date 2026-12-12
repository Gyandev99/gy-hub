import { Suspense } from "react";
import prisma from "@/lib/prisma";
import ProjectsManager from "@/components/admin/ProjectsManager";

async function ProjectsDataLoader() {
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

  return <ProjectsManager initialProjects={projects} categories={categories} />;
}

export default function AdminProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 text-center text-sm text-[#9CA3AF]">
          Loading projects & categories...
        </div>
      }
    >
      <ProjectsDataLoader />
    </Suspense>
  );
}