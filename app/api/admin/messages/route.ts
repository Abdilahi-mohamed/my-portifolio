import { NextRequest, NextResponse } from "next/server";
import { hasAdminSession } from "@/backend/src/lib/auth";
import { getCollection } from "@/backend/src/lib/mongodb";

export async function GET(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await hasAdminSession(request))) {
    return NextResponse.json({ message: "Sign in to read messages." }, { status: 401, headers });
  }
  const page = Number(request.nextUrl.searchParams.get("page") || 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) {
    return NextResponse.json({ message: "Invalid page." }, { status: 400, headers });
  }
  try {
    const inbox = await getCollection("contactMessages");
    const limit = 20;
    const [messages, total] = await Promise.all([
      inbox
        .find({}, { projection: { name: 1, email: 1, message: 1, receivedAt: 1 } })
        .sort({ receivedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      inbox.countDocuments(),
    ]);
    return NextResponse.json({ messages, total, pages: Math.ceil(total / limit) }, { headers });
  } catch {
    return NextResponse.json({ message: "Could not load messages." }, { status: 503, headers });
  }
}
