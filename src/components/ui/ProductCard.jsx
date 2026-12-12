import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Sparkles, Tag } from "lucide-react";

export default function ProductCard({ product }) {
  const isFree = product.pricingType === "FREE" || product.priceInr === 0;
  const categoryLabel =
    typeof product.category === "object" && product.category !== null
      ? product.category.name
      : product.category || "Digital Tool";

  const hubTag =
    product.accentTag ||
    product.project?.name ||
    product.pricingType ||
    "GY HUB Release";

  return (
    <article className="hub-card group flex flex-col justify-between p-6">
      <div>
        {/* Top Row: Category & Pricing Badge */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111319] px-2.5 py-1 text-xs font-medium text-[#9CA3AF]">
            <Tag className="h-3 w-3 text-[#F5C451]" />
            {categoryLabel}
          </span>

          {isFree ? (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-400">
              FREE
            </span>
          ) : (
            <span className="rounded-full border border-[#F5C451]/40 bg-[#F5C451]/15 px-3 py-0.5 text-xs font-semibold text-[#F5C451]">
              ₹{product.priceInr} {product.pricingType === "FREEMIUM" ? "• Pro" : ""}
            </span>
          )}
        </div>

        {/* Title & Accent Tag */}
        <div className="mt-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F5C451]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{hubTag}</span>
          </div>
          <h3 className="mt-1.5 text-xl font-bold text-white transition-colors group-hover:text-[#F5C451]">
            {product.name}
          </h3>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#9CA3AF]">
          {product.shortDescription}
        </p>
      </div>

      {/* Footer Meta & CTA */}
      <div className="mt-6 border-t border-white/[0.08] pt-4">
        <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#F5C451]" />
            {product.platform}
          </span>
          <span className="font-mono text-white/70">{product.version}</span>
        </div>

        <Link
          href={`/projects/${product.slug}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111319] px-4 py-2.5 text-sm font-semibold text-white transition-all group-hover:border-[#F5C451] group-hover:bg-[#F5C451] group-hover:text-[#08090C]"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}