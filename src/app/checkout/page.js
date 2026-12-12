import { Suspense } from "react";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import CheckoutClient from "@/components/checkout/CheckoutClient";

async function CheckoutLoader({ searchParamsPromise }) {
  const [user, resolvedSearch] = await Promise.all([
    getCurrentUser(),
    searchParamsPromise,
  ]);

  if (!user) {
    redirect("/login");
  }

  const planSlug = resolvedSearch?.plan;
  const productSlug = resolvedSearch?.product;

  let checkoutItem = null;

  if (planSlug) {
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { slug: String(planSlug) },
    });
    if (plan && plan.priceInr > 0) {
      checkoutItem = {
        type: "PLAN",
        slug: plan.slug,
        title: plan.name,
        description: plan.description,
        priceInr: plan.priceInr,
        priceUsd: plan.priceUsd,
        billingNote: plan.interval === "YEARLY" ? "Billed annually" : "Billed monthly",
      };
    }
  } else if (productSlug) {
    const product = await prisma.product.findUnique({
      where: { slug: String(productSlug) },
    });
    if (product && product.priceInr > 0) {
      checkoutItem = {
        type: "PRODUCT",
        slug: product.slug,
        title: product.name,
        description: product.shortDescription,
        priceInr: product.priceInr,
        priceUsd: product.priceUsd,
        billingNote: "One-time lifetime license",
      };
    }
  }

  if (!checkoutItem) {
    redirect("/pricing");
  }

  return <CheckoutClient item={checkoutItem} user={user} />;
}

export default function CheckoutPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-[#151821] p-12 text-center text-sm text-[#9CA3AF]">
            Preparing encrypted checkout...
          </div>
        }
      >
        <CheckoutLoader searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}