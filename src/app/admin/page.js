import { Suspense } from "react";
import Link from "next/link";
import {
  Users,
  FolderKanban,
  Package,
  Image as ImageIcon,
  IndianRupee,
  Activity,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import prisma from "@/lib/prisma";

async function AdminOverviewContent() {
  const [
    userCount,
    projectCount,
    productCount,
    wallpaperCount,
    paidOrdersAgg,
    recentProjects,
    recentProducts,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.product.count(),
    prisma.wallpaper.count(),
    prisma.order.aggregate({
      where: { status: "PAID" },
      _sum: { totalAmount: true },
      _count: { id: true },
    }),
    prisma.project.findMany({
      take: 4,
      orderBy: { createdAt: "desc" },
      include: { category: true, _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { category: true, project: true },
    }),
    prisma.adminAuditLog.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { admin: { select: { name: true } } },
    }),
  ]);

  const totalRevenueInr = paidOrdersAgg._sum.totalAmount || 0;

  const stats = [
    {
      label: "Total Users",
      value: userCount,
      sub: "Registered accounts",
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Projects (Hubs)",
      value: projectCount,
      sub: "Business modules",
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Products & Tools",
      value: productCount,
      sub: "Apps, software & kits",
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "4K Wallpapers",
      value: wallpaperCount,
      sub: "Watermark-free vault",
      icon: ImageIcon,
      href: "/admin/wallpapers",
    },
    {
      label: "Paid Revenue",
      value: `₹${totalRevenueInr}`,
      sub: `${paidOrdersAgg._count.id} completed orders`,
      icon: IndianRupee,
      href: "/admin/users",
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="hub-card group p-5 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#9CA3AF] uppercase">
                  {stat.label}
                </span>
                <div className="rounded-lg border border-[#F5C451]/30 bg-[#111319] p-2 text-[#F5C451]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-white group-hover:text-[#F5C451]">
                {stat.value}
              </div>
              <p className="mt-1 text-xs text-[#9CA3AF]">{stat.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111319] p-5">
        <div>
          <h2 className="text-base font-bold text-white">Quick Ecosystem Actions</h2>
          <p className="text-xs text-[#9CA3AF]">
            Add new projects, publish software releases, or upload 4K wallpapers without code changes.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C451] px-4 py-2.5 text-xs font-bold text-[#08090C] hover:bg-[#FFD46B]"
          >
            <Plus className="h-4 w-4" />
            <span>Manage Projects</span>
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#151821] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F5C451]"
          >
            <Plus className="h-4 w-4 text-[#F5C451]" />
            <span>Manage Products</span>
          </Link>
        </div>
      </div>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Projects */}
        <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Projects (Business Modules)</h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C451] hover:underline"
            >
              <span>View All</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/[0.08]">
            {recentProjects.length === 0 ? (
              <p className="py-6 text-sm text-[#9CA3AF]">No projects created yet.</p>
            ) : (
              recentProjects.map((proj) => (
                <div key={proj.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="font-semibold text-white">{proj.name}</p>
                    <p className="text-xs text-[#9CA3AF]">
                      {proj.category?.name} • {proj._count.products} products
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      proj.status === "PUBLISHED"
                        ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border border-amber-500/30 bg-amber-500/10 text-amber-300"
                    }`}
                  >
                    {proj.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Live Products */}
        <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Recent Products & Tools</h2>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C451] hover:underline"
            >
              <span>Manage Products</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-white/[0.08]">
            {recentProducts.length === 0 ? (
              <p className="py-6 text-sm text-[#9CA3AF]">No products added yet.</p>
            ) : (
              recentProducts.map((prod) => (
                <div key={prod.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="font-semibold text-white">{prod.name}</p>
                    <p className="text-xs text-[#9CA3AF]">
                      {prod.platform} • {prod.version} ({prod.pricingType})
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#F5C451]">
                    {prod.priceInr === 0 ? "FREE" : `₹${prod.priceInr}`}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Security Audit Trail */}
      <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#F5C451]" />
          <h2 className="text-base font-bold text-white">Recent Admin Activity Log</h2>
        </div>

        <div className="mt-4 space-y-2.5">
          {recentAuditLogs.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No admin audit entries recorded yet.</p>
          ) : (
            recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#111319] px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#F5C451]/15 px-2 py-0.5 font-mono font-semibold text-[#F5C451]">
                    {log.action}
                  </span>
                  <span className="text-white">{log.details || log.entityType}</span>
                </div>
                <span className="text-[#9CA3AF]">
                  by {log.admin?.name} • {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 text-center text-sm text-[#9CA3AF]">
          Loading dashboard metrics...
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}