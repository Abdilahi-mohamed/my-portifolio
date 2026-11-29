import { NextResponse } from "next/server";
import { getCollection } from "@/backend/src/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const record = await (await getCollection("portfolio")).findOne({ _id: "primary" });
    if (!record?.content) {
      return NextResponse.json(
        { message: "No portfolio data was found in the database." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(record.content, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to load portfolio content:", error);
    return NextResponse.json(
      { message: "Portfolio data could not be loaded from the database." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
