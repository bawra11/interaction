import { NextResponse } from "next/server";
import { listContentDistinctionTypes } from "@/lib/content-store";

/** Public catalog read used by the apply form (admin content API is admin-only). */
export async function GET() {
  try {
    const types = await listContentDistinctionTypes();
    return NextResponse.json({ data: types.filter((t) => t.active) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load distinction types";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
