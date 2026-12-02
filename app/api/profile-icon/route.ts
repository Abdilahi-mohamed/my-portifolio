import { NextRequest, NextResponse } from "next/server";
import { getCollection } from "@/backend/src/lib/mongodb";

export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function profilePhotoUrl(value: unknown, request: NextRequest): URL | null {
  if (typeof value !== "string" || value.length === 0) return null;
  if (/^\/api\/media\/[a-f0-9]{32}\.(?:png|jpg|webp|gif)$/.test(value)) {
    return new URL(value, request.url);
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function redirectToIcon(url: URL) {
  return NextResponse.redirect(url, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest) {
  try {
    const record = await (await getCollection("portfolio")).findOne({ _id: "primary" });
    const content = record?.content;
    const about = isRecord(content) ? content.about : null;
    const photo = isRecord(about) ? about.photo : null;
    const photoUrl = profilePhotoUrl(photo, request);
    return redirectToIcon(photoUrl ?? new URL("/favicon.png", request.url));
  } catch (error) {
    console.error("Unable to load profile icon:", error);
    return NextResponse.json(
      { message: "The profile icon could not be loaded." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
