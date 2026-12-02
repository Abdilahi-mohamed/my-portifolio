import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { hasAdminSession } from "@/backend/src/lib/auth";
import { getStorage, PutObjectCommand } from "@/backend/src/lib/storage";

const uploadTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

export async function POST(request: NextRequest) {
  if (!await hasAdminSession(request)) {
    return NextResponse.json({ message: "Sign in to upload portfolio media." }, { status: 401 });
  }
  const contentType = request.headers.get("content-type")?.split(";")[0].trim();
  let extension = contentType ? uploadTypes[contentType] : undefined;
  if (contentType === "video/mp4") extension = "mp4";
  if (contentType === "video/webm") extension = "webm";
  if (!extension) {
    return NextResponse.json({
      message: "Choose a PDF, PNG, JPEG, WebP, or GIF image, or an MP4 or WebM video.",
    }, { status: 415 });
  }
  const maxBytes = extension === "mp4" || extension === "webm"
    ? 50 * 1024 * 1024
    : extension === "pdf" ? 10 * 1024 * 1024 : 8 * 1024 * 1024;
  const arrayBuffer = await request.arrayBuffer();
  const media = Buffer.from(arrayBuffer);
  if (media.length === 0 || media.length > maxBytes) {
    return NextResponse.json({ message: "The selected file is empty or exceeds its upload size limit." }, { status: 413 });
  }

  try {
    const filename = `${randomBytes(16).toString("hex")}.${extension}`;
    const storage = getStorage();
    if (!storage) {
      const uploadDirectory = join(process.cwd(), "backend", "data", "uploads");
      await mkdir(uploadDirectory, { recursive: true });
      await writeFile(join(uploadDirectory, filename), media);
      return NextResponse.json({ url: `/api/media/${filename}` }, { status: 201 });
    }
    await storage.client.send(new PutObjectCommand({
      Bucket: storage.bucket,
      Key: filename,
      Body: media,
      ContentLength: media.length,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }));
    return NextResponse.json({ url: `/api/media/${filename}` }, { status: 201 });
  } catch (error) {
    console.error("Unable to upload media:", error);
    return NextResponse.json({ message: "The media could not be saved." }, { status: 500 });
  }
}
