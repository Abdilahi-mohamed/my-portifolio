import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getCollection } from "@/backend/src/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const record = await (await getCollection("portfolio")).findOne({ _id: "primary" });
    if (record?.content) {
      return NextResponse.json(record.content, { headers: { "Cache-Control": "no-store" } });
    }
  } catch (error) {
    console.error("Unable to load portfolio content:", error);
  }

  try {
    const defaultContent = JSON.parse(
      await readFile(join(process.cwd(), "shared", "portfolio.default.json"), "utf8"),
    );
    return NextResponse.json(defaultContent, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to load default portfolio content:", error);
    return NextResponse.json({ message: "Portfolio content could not be loaded." }, { status: 500 });
  }
}
