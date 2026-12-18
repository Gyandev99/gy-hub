"use client";

import Link from "next/link";
import { Clock, ArrowLeft, Sparkles } from "lucide-react";

export default function ComingSoonOverlay({ children, active = true }) {
  if (!active) return children;

  return (
    <div className="relative min-h-[85vh] overflow-hidden">
      {/* Peeche wala original Pricing page (blur + click disabled) */}
      <div className="pointer-events-none select-none blur-md opacity-40">
        {children}
      </div>

      {/* Upar wala Coming Soon card */}
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#08090C]/65 px-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-3xl border border-[#F5C451]/30 bg-[#151821] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5C451]/30 bg-[#F5C451]/10 text-[#F5C451]">
            <Clock className="h-7 w-7" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#F5C451]/25 bg-[#F5C451]/10 px-3 py-1 text-[11px] font-semibold text-[#F5C451]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pro Plans Launching Soon</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-white">
            Coming <span className="text-[#F5C451]">Soon</span>
          </h1>

          <p className="mt-2 text-sm text-[#9CA3AF]">
            Paid memberships are being set up right now. Until then, you can
            enjoy all free 4K wallpapers and free tools on GY HUB.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/wallpapers"
              className="rounded-xl bg-[#F5C451] px-5 py-2.5 text-xs font-bold text-[#08090C] hover:bg-[#FFD46B]"
            >
              Explore Free Wallpapers
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#111319] px-5 py-2.5 text-xs font-semibold text-white hover:border-white/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}