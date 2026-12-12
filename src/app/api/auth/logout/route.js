import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth";

export async function POST(request) {
  try {
    let revokeAll = false;
    try {
      const body = await request.json();
      revokeAll = Boolean(body?.allSessions);
    } catch {
      revokeAll = false;
    }

    await destroyCurrentSession(revokeAll);

    return NextResponse.json({
      message: revokeAll
        ? "Logged out from all devices."
        : "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout API error:", error);
    return NextResponse.json(
      { error: "Failed to log out properly." },
      { status: 500 }
    );
  }
}