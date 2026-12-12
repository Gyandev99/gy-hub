import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "gyhub_session";
const SESSION_DURATION_DAYS = 14;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 12);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

function hashSessionToken(rawToken) {
  const secret = process.env.SESSION_SECRET || "fallback-dev-secret-change-me";
  return crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");
}

export async function createUserSession(userId, request) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000
  );

  const userAgent = request?.headers?.get("user-agent")?.slice(0, 255) || null;
  const forwarded = request?.headers?.get("x-forwarded-for");
  const ipAddress = forwarded
    ? forwarded.split(",")[0].trim()
    : request?.headers?.get("x-real-ip") || null;

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      userAgent,
      ipAddress,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!rawToken) {
      return null;
    }

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
            countryCode: true,
            preferredLang: true,
            emailVerified: true,
            twoFactorActive: true,
            isSuspended: true,
            createdAt: true,
          },
        },
      },
    });

    if (!session) {
      return null;
    }

    if (new Date() > session.expiresAt || session.user.isSuspended) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required", status: 401, user: null };
  }
  return { error: null, status: 200, user };
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required", status: 401, user: null };
  }
  if (user.role !== "ADMIN") {
    return { error: "Administrator access required", status: 403, user: null };
  }
  return { error: null, status: 200, user };
}

export async function destroyCurrentSession(revokeAll = false) {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    const existing = await prisma.session
      .findUnique({ where: { tokenHash } })
      .catch(() => null);

    if (existing) {
      if (revokeAll) {
        await prisma.session
          .deleteMany({ where: { userId: existing.userId } })
          .catch(() => {});
      } else {
        await prisma.session
          .delete({ where: { id: existing.id } })
          .catch(() => {});
      }
    }
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}