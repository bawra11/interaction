import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { MEDIA_ALLOWED_MIME, MEDIA_BUCKET } from "@/lib/media/constants";
import {
  PAYMENT_SLIP_MAX_BYTES,
  paymentSlipPath,
  publicPaymentSlipUrl,
} from "@/lib/media/payment-slip";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

const prepareSchema = z.object({
  action: z.literal("prepare").optional(),
  mimeType: z.enum(MEDIA_ALLOWED_MIME),
  byteSize: z.number().int().positive().max(PAYMENT_SLIP_MAX_BYTES),
  originalName: z.string().min(1).max(240),
});

export async function POST(req: NextRequest) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Service role is not configured" }, { status: 503 });
    }

    const body = prepareSchema.parse(await req.json());
    const storagePath = paymentSlipPath(body.mimeType, randomUUID());
    const service = createServiceClient();
    const { data, error } = await service.storage
      .from(MEDIA_BUCKET)
      .createSignedUploadUrl(storagePath);
    if (error) throw new Error(error.message);
    if (!data) throw new Error("Could not create upload URL");

    return NextResponse.json({
      storagePath,
      token: data.token,
      path: data.path,
      publicUrl: publicPaymentSlipUrl(storagePath),
      maxBytes: PAYMENT_SLIP_MAX_BYTES,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid request" },
        { status: 400 },
      );
    }
    const message = err instanceof Error ? err.message : "Could not prepare payment slip upload";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
