import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { listApplications, updateApplication } from "@/lib/store";

export async function GET() {
  const apps = await listApplications();
  return NextResponse.json({ applications: apps });
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["draft", "submitted", "paid", "under_review", "verified", "rejected"]).optional(),
  payment_status: z.enum(["pending", "paid", "failed", "skipped", "refunded"]).optional(),
  locked_preview: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const body = patchSchema.parse(await req.json());
    const patch: Record<string, unknown> = { ...body };
    delete patch.id;
    if (body.status === "verified") {
      patch.verified_at = new Date().toISOString();
      patch.locked_preview = false;
    }
    const updated = await updateApplication(body.id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ application: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
