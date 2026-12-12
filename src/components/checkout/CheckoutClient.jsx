"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Globe,
  IndianRupee,
  Lock,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";

export default function CheckoutClient({ item, user }) {
  const router = useRouter();
  const [gateway, setGateway] = useState(
    user.countryCode === "IN" ? "RAZORPAY" : "STRIPE"
  );
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  const displayPrice =
    gateway === "RAZORPAY" ? `₹${item.priceInr}` : `$${item.priceUsd} USD`;

  async function handleCheckout() {
    setError("");
    setProcessing(true);

    try {
      const createRes = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: item.type,
          slug: item.slug,
          gateway,
        }),
      });

      const createData = await createRes.json();
      if (!createRes.ok) {
        setError(createData.error || "Unable to create checkout order.");
        setProcessing(false);
        return;
      }

      // Complete sandbox verification (or trigger live Razorpay checkout if configured)
      const verifyRes = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: createData.order.id,
          gatewayOrderId: createData.gatewayOrderId,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setError(verifyData.error || "Payment verification failed.");
        setProcessing(false);
        return;
      }

      setSuccessOrder(verifyData.orderNumber);
      router.refresh();
    } catch {
      setError("Network error during checkout. Please try again.");
    } finally {
      setProcessing(false);
    }
  }

  if (successOrder) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-500/30 bg-[#151821] p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-white">
          Payment Confirmed!
        </h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          Order <span className="font-mono font-bold text-[#F5C451]">{successOrder}</span> has been activated on your GY HUB account.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              router.push("/dashboard");
              router.refresh();
            }}
            className="gold-glow rounded-xl bg-[#F5C451] px-6 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B]"
          >
            Go to Member Dashboard
          </button>
          <button
            type="button"
            onClick={() => {
              router.push("/wallpapers");
              router.refresh();
            }}
            className="rounded-xl border border-white/15 bg-[#111319] px-6 py-3 text-sm font-semibold text-white hover:border-[#F5C451]"
          >
            Explore 4K Wallpapers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-[#151821] p-7 sm:p-9 shadow-2xl">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3 py-1 text-xs font-semibold text-[#F5C451]">
        <Lock className="h-3.5 w-3.5" />
        <span>Encrypted GY HUB Checkout</span>
      </div>

      <h1 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
        Complete Your Upgrade
      </h1>
      <p className="mt-1 text-xs text-[#9CA3AF]">
        Billing account: <span className="text-white">{user.name}</span> ({user.email})
      </p>

      {/* Order Summary Card */}
      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#111319] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#F5C451] uppercase">
              {item.type === "PLAN" ? "Pro Membership Plan" : "Digital License"}
            </span>
            <h2 className="mt-1 text-lg font-bold text-white">{item.title}</h2>
            <p className="mt-1 text-xs text-[#9CA3AF]">{item.description}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-[#F5C451]">
              {displayPrice}
            </div>
            <span className="text-[11px] text-[#9CA3AF]">{item.billingNote}</span>
          </div>
        </div>
      </div>

      {/* Gateway Selection */}
      <div className="mt-6">
        <label className="block text-xs font-semibold tracking-wider text-[#9CA3AF] uppercase">
          Select Payment Gateway
        </label>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setGateway("RAZORPAY")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              gateway === "RAZORPAY"
                ? "border-[#F5C451] bg-[#F5C451]/10"
                : "border-white/10 bg-[#111319] hover:border-white/25"
            }`}
          >
            <IndianRupee className="h-5 w-5 text-[#F5C451]" />
            <div>
              <p className="text-sm font-bold text-white">Razorpay (India)</p>
              <p className="text-[11px] text-[#9CA3AF]">UPI, RuPay, Cards, NetBanking</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setGateway("STRIPE")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              gateway === "STRIPE"
                ? "border-[#F5C451] bg-[#F5C451]/10"
                : "border-white/10 bg-[#111319] hover:border-white/25"
            }`}
          >
            <Globe className="h-5 w-5 text-[#F5C451]" />
            <div>
              <p className="text-sm font-bold text-white">Stripe (Global)</p>
              <p className="text-[11px] text-[#9CA3AF]">International Visa, Mastercard, Amex</p>
            </div>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Pay CTA */}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={processing}
        className="gold-glow mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-6 py-4 text-sm font-extrabold text-[#08090C] transition-all hover:bg-[#FFD46B] disabled:opacity-60"
      >
        <CreditCard className="h-4 w-4" />
        <span>
          {processing
            ? "Processing Secure Payment..."
            : `Pay ${displayPrice} & Activate Instantly`}
        </span>
      </button>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#9CA3AF]">
        <ShieldCheck className="h-4 w-4 text-[#F5C451]" />
        <span>
          Sandbox test mode active when API keys are omitted — instant DB order & subscription verification.
        </span>
      </p>
    </div>
  );
}