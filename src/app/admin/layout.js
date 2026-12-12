import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Package,
  Image as ImageIcon,
  Users,
  ShieldCheck,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

const ADMIN_NAV = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Projects (Hubs)", href: "/admin/projects", icon: FolderKanban },
  { name: "Products & Apps", href: "/admin/products", icon: Package },
  { name: "4K Wallpapers", href: "/admin/wallpapers", icon: ImageIcon },
  { name: "Users & Orders", href: "/admin/users", icon: Users },
];

async function AdminGuard({ children }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Admin Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#F5C451]/25 bg-gradient-to-r from-[#151821] via-[#111319] to-[#151821] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3 py-1 text-xs font-semibold text-[#F5C451]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>GY HUB Command Center</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Signed in as <span className="font-semibold text-white">{user.name}</span> ({user.email})
          </p>
        </div>

        {/* Navigation Pills */}
        <nav className="flex flex-wrap gap-2" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#08090C]/80 px-3.5 py-2.5 text-xs font-semibold text-[#F5F7FA] transition-all hover:border-[#F5C451] hover:bg-[#F5C451] hover:text-[#08090C]"
              >
                <Icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {children}
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Verifying administrator access...
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}