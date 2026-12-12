"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#F5C451]/40 bg-[#111319] text-[#F5C451]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-white">
              Welcome Back to <span className="text-[#F5C451]">GY HUB</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#9CA3AF]">
              Sign in to access your downloads, purchases, and Pro vault.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
              >
                Email Address
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-4 pl-10 text-sm text-white placeholder-[#6B7280] transition-colors focus:border-[#F5C451] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
                >
                  Password
                </label>
              </div>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-11 pl-10 text-sm text-white placeholder-[#6B7280] transition-colors focus:border-[#F5C451] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#9CA3AF] hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3 text-sm font-bold text-[#08090C] transition-all hover:bg-[#FFD46B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "Signing In..." : "Sign In"}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-sm text-[#9CA3AF]">
            Don&apos;t have a GY HUB account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#F5C451] hover:underline"
            >
              Create Account
            </Link>
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#9CA3AF]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#F5C451]" />
          <span>Protected by encrypted HTTP-only session security</span>
        </p>
      </div>
    </div>
  );
}