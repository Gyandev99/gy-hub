import { Suspense } from "react";
import Link from "next/link";
import { Check, Crown, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import ComingSoonOverlay from "@/components/pricing/ComingSoonOverlay";

export const metadata = {
  title: "Membership & Pricing | GY HUB",
  description:
    "Flexible Free, Monthly Pro, and Yearly Pro plans for GY HUB 4K wallpapers and software ecosystem.",
};

async function PricingContent() {
  const [plans, user] = await Promise.all([
    prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { priceInr: "asc" },
    }),
    getCurrentUser(),
  ]);

  return (
    <ComingSoonOverlay active={true}>
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3.5 py-1 text-xs font-semibold text-[#F5C451]">
          <Crown className="h-3.5 w-3.5" />
          <span>Transparent India & Global Pricing</span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Upgrade Your <span className="text-[#F5C451]">Digital Arsenal</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          Start free forever with core tools and daily 4K wallpapers, or unlock the entire watermark-free Pro vault and creator licenses.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const isPopular = plan.interval === "MONTHLY";
          const isFree = plan.priceInr === 0;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl p-8 transition-all ${
                isPopular
                  ? "border-2 border-[#F5C451] bg-gradient-to-b from-[#1A1E29] to-[#111319] shadow-2xl"
                  : "border border-white/10 bg-[#151821]"
              }`}
            >
              {isPopular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#F5C451] px-4 py-1 text-xs font-extrabold tracking-wide text-[#08090C] uppercase">
                  Most Popular
                </span>
              )}

              <div>
                <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
                  {plan.description}
                </p>

                <div className="mt-6 border-b border-white/[0.08] pb-6">
                  {isFree ? (
                    <div className="text-4xl font-extrabold text-white">
                      ₹0{" "}
                      <span className="text-sm font-normal text-[#9CA3AF]">
                        / forever
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div className="text-4xl font-extrabold text-white">
                        ₹{plan.priceInr}
                        <span className="text-sm font-normal text-[#9CA3AF]">
                          {" "}
                          / {plan.interval === "YEARLY" ? "year" : "month"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#F5C451]">
                        International: ${plan.priceUsd} USD
                      </p>
                    </div>
                  )}
                </div>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#E5E7EB]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C451]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {isFree ? (
                  <Link
                    href={user ? "/dashboard" : "/register"}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111319] px-5 py-3 text-sm font-bold text-white transition-colors hover:border-[#F5C451]"
                  >
                    <span>{user ? "Go to Dashboard" : "Start Free"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href={user ? `/checkout?plan=${plan.slug}` : "/register"}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all ${
                      isPopular
                        ? "gold-glow bg-[#F5C451] text-[#08090C] hover:bg-[#FFD46B]"
                        : "border border-[#F5C451]/40 bg-[#F5C451]/15 text-[#F5C451] hover:bg-[#F5C451] hover:text-[#08090C]"
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{user ? `Subscribe to ${plan.name}` : "Sign Up to Subscribe"}</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Trust Footer */}
      <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-[#9CA3AF]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#F5C451]" />
          Razorpay (UPI, Cards, NetBanking for India)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#F5C451]" />
          Stripe (International Cards & Global Currencies)
        </span>
      </div>
    </div>
    </ComingSoonOverlay>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Loading membership plans...
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}