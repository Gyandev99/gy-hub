import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

async function ProductDetailContent({ paramsPromise }) {
  const { slug } = await paramsPromise;

  const [product, user] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        project: true,
        versions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!product || (product.status !== "PUBLISHED" && user?.role !== "ADMIN")) {
    notFound();
  }

  const isFree = product.pricingType === "FREE" || product.priceInr === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Back Link */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#9CA3AF] transition-colors hover:text-[#F5C451]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to All Projects</span>
      </Link>

      {/* Main Split Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Product Story, Features & Specs */}
        <div className="space-y-8 lg:col-span-8">
          <div className="rounded-3xl border border-white/10 bg-[#151821] p-7 sm:p-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111319] px-3 py-1 text-xs font-medium text-[#9CA3AF]">
                <Tag className="h-3.5 w-3.5 text-[#F5C451]" />
                {product.category?.name}
              </span>

              {product.project && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5C451]/30 bg-[#F5C451]/10 px-3 py-1 text-xs font-semibold text-[#F5C451]">
                  <Layers className="h-3.5 w-3.5" />
                  {product.project.name}
                </span>
              )}

              <span className="rounded-lg border border-white/10 bg-[#111319] px-2.5 py-1 font-mono text-xs text-white/80">
                {product.version}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#9CA3AF]">
              {product.shortDescription}
            </p>

            <div className="mt-6 border-t border-white/[0.08] pt-6">
              <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                About This Release
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#D1D5DB]">
                {product.fullDescription}
              </p>
            </div>
          </div>

          {/* Key Features */}
          {product.features?.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-[#151821] p-7 sm:p-9">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#F5C451]" />
                <h2 className="text-xl font-bold text-white">Key Highlights & Features</h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {product.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#111319] p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C451]" />
                    <span className="text-sm text-[#F5F7FA]">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* System Requirements & Changelog */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Cpu className="h-4 w-4 text-[#F5C451]" />
                <span>System Requirements</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
                {product.systemRequirements ||
                  `Compatible with ${product.platform}. Standard modern hardware supported.`}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-[#F5C451]" />
                <span>Release Notes ({product.version})</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
                {product.changelog ||
                  "Official verified build released on GY HUB with integrity protection."}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase / Download Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#F5C451]/30 bg-[#151821] p-7 shadow-2xl">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#9CA3AF] uppercase">
                License Tier
              </span>
              <span className="rounded-full bg-[#F5C451]/15 px-3 py-0.5 text-xs font-bold text-[#F5C451]">
                {product.pricingType}
              </span>
            </div>

            <div className="mt-4">
              {isFree ? (
                <div className="text-3xl font-extrabold text-emerald-400">FREE</div>
              ) : (
                <div>
                  <div className="text-3xl font-extrabold text-white">
                    ₹{product.priceInr}{" "}
                    <span className="text-sm font-normal text-[#9CA3AF]">
                      / ${product.priceUsd} USD
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {product.pricingType === "FREEMIUM"
                      ? "Core edition is free • Pro license unlocks all features"
                      : "One-time purchase • Instant digital access"}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              {product.externalUrl ? (
                <a
                  href={product.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3.5 text-sm font-bold text-[#08090C] transition-all hover:bg-[#FFD46B]"
                >
                  <span>Launch / Download</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : user ? (
                <Link
                  href="/dashboard"
                  className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3.5 text-sm font-bold text-[#08090C] transition-all hover:bg-[#FFD46B]"
                >
                  <Download className="h-4 w-4" />
                  <span>{isFree ? "Access in Dashboard" : "Proceed to Checkout"}</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-5 py-3.5 text-sm font-bold text-[#08090C] transition-all hover:bg-[#FFD46B]"
                >
                  <Download className="h-4 w-4" />
                  <span>Sign In to Download</span>
                </Link>
              )}
            </div>

            <dl className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#9CA3AF]">Platform</dt>
                <dd className="font-semibold text-white">{product.platform}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#9CA3AF]">Latest Version</dt>
                <dd className="font-mono font-semibold text-white">{product.version}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#9CA3AF]">License</dt>
                <dd className="text-right font-medium text-white">{product.licenseInfo}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#9CA3AF]">
          Loading release details...
        </div>
      }
    >
      <ProductDetailContent paramsPromise={params} />
    </Suspense>
  );
}