"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Globe,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const COUNTRIES = [
  { code: "IN", label: "India (INR ₹)" },
  { code: "US", label: "United States (USD $)" },
  { code: "GB", label: "United Kingdom (GBP £)" },
  { code: "DE", label: "Germany / EU (EUR €)" },
  { code: "AU", label: "Australia (AUD $)" },
  { code: "GLOBAL", label: "Other International" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("IN");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, countryCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed.");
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
      setError("Network error. Please try again.");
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
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-white">
              Create Your <span className="text-[#F5C451]">GY HUB</span> ID
            </h1>
            <p className="mt-1.5 text-sm text-[#9CA3AF]">
              One unified account for software, AI tools, and 4K wallpapers.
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
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
              >
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="GyanDev"
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-4 pl-10 text-sm text-white placeholder-[#6B7280] focus:border-[#F5C451] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-4 pl-10 text-sm text-white placeholder-[#6B7280] focus:border-[#F5C451] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="country"
                className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
              >
                Region & Billing Currency
              </label>
              <div className="relative mt-1.5">
                <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <select
                  id="country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-4 pl-10 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold tracking-wide text-[#9CA3AF] uppercase"
              >
                Password (Min. 8 Characters)
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-white/10 bg-[#111319] py-3 pr-11 pl-10 text-sm text-white placeholder-[#6B7280] focus:border-[#F5C451] focus:outline-none"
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
              className="gold-glow mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3 text-sm font-bold text-[#08090C] transition-all hover:bg-[#FFD46B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? "Creating Account..." : "Create Free Account"}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-sm text-[#9CA3AF]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#F5C451] hover:underline"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}