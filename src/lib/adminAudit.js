import prisma from "@/lib/prisma";

export async function logAdminAction({
  adminId,
  action,
  entityType,
  entityId = null,
  details = null,
  ipAddress = null,
}) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId,
        details: typeof details === "string" ? details : JSON.stringify(details),
        ipAddress,
      },
    });
  } catch (err) {
    console.error("Failed to record admin audit log:", err);
  }
}

export function slugifyText(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}