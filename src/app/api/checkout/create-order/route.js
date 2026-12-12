import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `GYH-${datePart}-${randPart}`;
}

export async function POST(request) {
  const auth = await requireUser();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const type = body.type === "PRODUCT" ? "PRODUCT" : "PLAN";
    const slug = String(body.slug || "").trim();
    const gateway = body.gateway === "STRIPE" ? "STRIPE" : "RAZORPAY";
    const currency = gateway === "STRIPE" ? "USD" : "INR";

    if (!slug) {
      return NextResponse.json(
        { error: "Missing product or subscription plan identifier." },
        { status: 400 }
      );
    }

    const orderNumber = generateOrderNumber();
    let amount = 0;
    let order = null;

    if (type === "PLAN") {
      const plan = await prisma.subscriptionPlan.findUnique({
        where: { slug },
      });
      if (!plan || !plan.isActive || plan.priceInr <= 0) {
        return NextResponse.json(
          { error: "Selected subscription plan is invalid or free." },
          { status: 400 }
        );
      }

      amount = currency === "USD" ? plan.priceUsd : plan.priceInr;
      const sandboxOrderId = `TEST_${gateway}_${crypto.randomBytes(6).toString("hex")}`;

      order = await prisma.order.create({
        data: {
          orderNumber,
          userId: auth.user.id,
          status: "PENDING",
          gateway,
          currency,
          subtotalAmount: amount,
          totalAmount: amount,
          couponCode: `PLAN:${plan.slug}`,
          gatewayOrderId: sandboxOrderId,
        },
      });
    } else {
      const product = await prisma.product.findUnique({
        where: { slug },
      });
      if (!product || product.status !== "PUBLISHED" || product.priceInr <= 0) {
        return NextResponse.json(
          { error: "Selected product is unavailable or free." },
          { status: 400 }
        );
      }

      amount = currency === "USD" ? product.priceUsd : product.priceInr;
      const sandboxOrderId = `TEST_${gateway}_${crypto.randomBytes(6).toString("hex")}`;

      order = await prisma.order.create({
        data: {
          orderNumber,
          userId: auth.user.id,
          status: "PENDING",
          gateway,
          currency,
          subtotalAmount: amount,
          totalAmount: amount,
          gatewayOrderId: sandboxOrderId,
          items: {
            create: [
              {
                productId: product.id,
                productName: product.name,
                unitPrice: amount,
                quantity: 1,
              },
            ],
          },
        },
        include: { items: true },
      });
    }

    // If live Razorpay keys exist in .env, create a real Razorpay order
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;

    if (gateway === "RAZORPAY" && rzpKeyId && rzpSecret) {
      const authHeader = Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amount * 100,
          currency: "INR",
          receipt: order.orderNumber,
        }),
      });

      if (rzpRes.ok) {
        const rzpOrder = await rzpRes.json();
        await prisma.order.update({
          where: { id: order.id },
          data: { gatewayOrderId: rzpOrder.id },
        });

        return NextResponse.json({
          mode: "LIVE_RAZORPAY",
          keyId: rzpKeyId,
          gatewayOrderId: rzpOrder.id,
          order,
        });
      }
    }

    return NextResponse.json({
      mode: "SANDBOX",
      gateway,
      gatewayOrderId: order.gatewayOrderId,
      order,
    });
  } catch (error) {
    console.error("Create checkout order error:", error);
    return NextResponse.json(
      {
        error:
          error?.message?.split("\n").pop()?.trim() ||
          "Unable to initialize checkout session.",
      },
      { status: 500 }
    );
  }
}