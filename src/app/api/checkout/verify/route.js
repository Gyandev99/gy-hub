import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function POST(request) {
  const auth = await requireUser();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const orderId = String(body.orderId || "").trim();
    const gatewayOrderId = String(body.gatewayOrderId || "").trim();
    const gatewayPaymentId = String(
      body.gatewayPaymentId || `PAY_TEST_${crypto.randomBytes(5).toString("hex")}`
    ).trim();
    const gatewaySignature = body.gatewaySignature
      ? String(body.gatewaySignature).trim()
      : null;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.userId !== auth.user.id) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "PAID") {
      return NextResponse.json({
        message: "Order already verified.",
        orderNumber: order.orderNumber,
      });
    }

    // Verify Razorpay HMAC signature if live signature was provided
    if (gatewaySignature && process.env.RAZORPAY_KEY_SECRET) {
      const expectedSig = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${gatewayOrderId}|${gatewayPaymentId}`)
        .digest("hex");

      if (expectedSig !== gatewaySignature) {
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    }

    // 1. Mark Order PAID directly on Order model
    const invoiceNumber = `INV-${order.orderNumber.replace("GYH-", "")}`;
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        gatewayPaymentId,
        invoiceNumber,
      },
    });

    // 2. If this order was for a Subscription Plan, activate Subscription
    if (order.couponCode?.startsWith("PLAN:")) {
      const planSlug = order.couponCode.replace("PLAN:", "");
      const plan = await prisma.subscriptionPlan.findUnique({
        where: { slug: planSlug },
      });

      if (plan) {
        const durationDays = plan.interval === "YEARLY" ? 365 : 30;
        const now = new Date();
        const periodEnd = new Date(
          now.getTime() + durationDays * 24 * 60 * 60 * 1000
        );

        await prisma.subscription.create({
          data: {
            userId: auth.user.id,
            planId: plan.id,
            status: "ACTIVE",
            gateway: order.gateway,
            gatewaySubscriptionId: `SUB_${gatewayPaymentId}`,
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
          },
        });
      }
    }

    return NextResponse.json({
      message: "Payment verified and access unlocked!",
      orderNumber: order.orderNumber,
      invoiceNumber,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      {
        error:
          error?.message?.split("\n").pop()?.trim() ||
          "Failed to verify payment.",
      },
      { status: 500 }
    );
  }
}