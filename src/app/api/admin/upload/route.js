import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request) {
  try {
    const user = await getCurrentUser();
if (!user || user.role !== "ADMIN") {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file selected" }, { status: 400 });
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PNG, JPG, and WEBP images are allowed" },
        { status: 400 }
      );
    }
    
    const MAX_SIZE_BYTES = 15 * 1024 * 1024;
if (file.size > MAX_SIZE_BYTES) {
  return NextResponse.json(
    { error: "File too large. Max allowed size is 15 MB." },
    { status: 400 }
  );
}

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || `.${file.type.split("/")[1]}`;
    const cleanBase = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-");
    const uniqueName = `${cleanBase}-${Date.now()}${ext}`;

    // 1. If Cloudinary keys exist (for Vercel / Live production), upload to Cloud
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.round(Date.now() / 1000);
      const folder = "gy-hub-wallpapers";
      const signature = crypto
        .createHash("sha1")
        .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
        .digest("hex");

      const cloudForm = new FormData();
      cloudForm.append("file", new Blob([buffer], { type: file.type }), uniqueName);
      cloudForm.append("api_key", apiKey);
      cloudForm.append("timestamp", String(timestamp));
      cloudForm.append("folder", folder);
      cloudForm.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: cloudForm }
      );
      const data = await uploadRes.json();

      if (!uploadRes.ok) {
        return NextResponse.json(
          { error: data?.error?.message || "Cloudinary upload failed" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        url: data.secure_url,
        fileKey: data.secure_url,
        format: ext.replace(".", "").toUpperCase(),
        dimensions: data.width && data.height ? `${data.width}x${data.height}` : "",
      });
    }

    // 2. Local Fallback (saves to both public/wallpapers and private/wallpapers)
    const publicDir = path.join(process.cwd(), "public", "wallpapers");
    const privateDir = path.join(process.cwd(), "private", "wallpapers");

    await mkdir(publicDir, { recursive: true });
    await mkdir(privateDir, { recursive: true });

    await writeFile(path.join(publicDir, uniqueName), buffer);
    await writeFile(path.join(privateDir, uniqueName), buffer);

    return NextResponse.json({
      url: `/wallpapers/${uniqueName}`,
      fileKey: `wallpapers/${uniqueName}`,
      format: ext.replace(".", "").toUpperCase(),
      dimensions: "",
    });
  } catch (error) {
    console.error("Wallpaper upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload wallpaper" },
      { status: 500 }
    );
  }
}