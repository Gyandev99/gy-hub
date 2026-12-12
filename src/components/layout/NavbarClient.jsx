"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Sparkles,
  Layers,
  Smartphone,
  Monitor,
  Image as ImageIcon,
  Crown,
  User,
  ArrowRight,
  LayoutDashboard,
  Shield,
  LogOut,
} from "lucide-react";

const NAV_LINKS = [
  { name: "All Projects", href: "/projects", icon: Layers },
  { name: "AI Tools", href: "/ai-tools", icon: Sparkles },
  { name: "Android Apps", href: "/android-apps", icon: Smartphone },
  { name: "Windows Software", href: "/windows-software", icon: Monitor },
  { name: "Wallpapers", href: "/wallpapers", icon: ImageIcon },
  { name: "Pricing", href: "/pricing", icon: Crown },
];

export default function NavbarClient({ user }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href) => pathname === href || pathname?.startsWith(`${href}/`);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#08090C]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5C451]/40 bg-gradient-to-br from-[#F5C451]/20 via-[#151821] to-[#08090C] shadow-inner transition-transform duration-300 group-hover:scale-105">
            <span className="text-base font-extrabold tracking-tight text-[#F5C451]">
              GY
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-wider text-white">
              GY <span className="text-[#F5C451]">HUB</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-widest text-[#9CA3AF] uppercase sm:block">
              Digital Ecosystem
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#F5C451]/15 text-[#F5C451]"
                    : "text-[#9CA3AF] hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth / User Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-xl border border-[#F5C451]/40 bg-[#F5C451]/15 px-3.5 py-2 text-xs font-bold text-[#F5C451] transition-colors hover:bg-[#F5C451] hover:text-[#08090C]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin Panel</span>
                </Link>
              )}

              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151821] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:border-[#F5C451]/40"
              >
                <LayoutDashboard className="h-4 w-4 text-[#F5C451]" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Sign Out"
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111319] px-3 py-2 text-xs font-medium text-[#9CA3AF] transition-colors hover:border-red-500/40 hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#9CA3AF] transition-colors hover:text-white"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                className="gold-glow flex items-center gap-1.5 rounded-xl bg-[#F5C451] px-4 py-2.5 text-sm font-semibold text-[#08090C] transition-all hover:bg-[#FFD46B]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#151821] p-2.5 text-[#9CA3AF] transition-colors hover:border-[#F5C451]/40 hover:text-white lg:hidden"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#111319] px-4 pt-3 pb-6 lg:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#F5C451]/15 text-[#F5C451]"
                      : "text-[#9CA3AF] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#F5C451]" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-4 py-2.5 text-sm font-bold text-[#08090C]"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#151821] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-[#F5C451]" />
                <span>My Dashboard ({user.name})</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl border border-white/15 bg-[#151821] px-4 py-2.5 text-sm font-semibold text-white hover:border-[#F5C451]/40"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl bg-[#F5C451] px-4 py-2.5 text-sm font-semibold text-[#08090C] hover:bg-[#FFD46B]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}