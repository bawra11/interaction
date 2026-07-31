import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { MEDIA_ALLOWED_MIME, MEDIA_BUCKET } from "@/lib/media/constants";
import {
  PAYMENT_SLIP_MAX_BYTES,
  paymentSlipPath,
  publicPaymentSlipUrl,
} from "@/lib/media/payment-slip";
import { createClient } from "@/lib/supabase/server";
import { isServiceRoleConfigured } from "@/lib/supabase/admin";
import { requireServiceDb } from "@/lib/supabase/db";

const prepareSchema = z.object({
  action: z.literal("prepare").optional(),
  mimeType: z.enum(MEDIA_ALLOWED_MIME),
  byteSize: z.number().int().positive().max(PAYMENT_SLIP_MAX_BYTES),
  originalName: z.string().min(1).max(240),
  /** Guest apply/register only — required when not signed in. */
  intent: z.enum(["apply", "register"]).optional(),
});

/** Simple in-process rate limit for guest signed-upload URLs. */
const guestUploadHits = new Map<string, { count: number; resetAt: number }>();
const GUEST_LIMIT = 10;
const GUEST_WINDOW_MS = 15 * 60 * 1000;

function clientKey(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

function allowGuestUpload(key: string) {
  const now = Date.now();
  const entry = guestUploadHits.get(key);
  if (!entry || entry.resetAt <= now) {
    guestUploadHits.set(key, { count: 1, resetAt: now + GUEST_WINDOW_MS });
    return true;
  }
  if (entry.count >= GUEST_LIMIT) return false;
  entry.count += 1;
  return true;
}

/**
 * Prepare a payment-slip Storage path.
 * Signed-in users get a path for direct authenticated upload.
 * Guests (apply/register) get a short-lived signed upload URL via service role.
 */
export async function POST(req: NextRequest) {
  try {
    const body = prepareSchema.parse(await req.json());
    const storagePath = paymentSlipPath(body.mimeType, randomUUID());
    const publicUrl = publicPaymentSlipUrl(storagePath);

    const supabase = await createClient();
    const {
      data: { user },
    } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

    if (user) {
      return NextResponse.json({
        storagePath,
        path: storagePath,
        publicUrl,
        maxBytes: PAYMENT_SLIP_MAX_BYTES,
        mode: "authenticated" as const,
      });
    }

    if (body.intent !== "apply" && body.intent !== "register") {
      return NextResponse.json(
        { error: "Sign in required, or pass intent apply|register for guest upload" },
        { status: 401 },
      );
    }

    if (!allowGuestUpload(clientKey(req))) {
      return NextResponse.json(
        { error: "Too many payment-slip upload attempts. Try again later." },
        { status: 429 },
      );
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Service role is not configured" }, { status: 503 });
    }

    const service = requireServiceDb();
    const { data, error } = await service.storage
      .from(MEDIA_BUCKET)
      .createSignedUploadUrl(storagePath);
    if (error) throw new Error(error.message);
    if (!data) throw new Error("Could not create upload URL");

    return NextResponse.json({
      storagePath,
      token: data.token,
      path: data.path,
      publicUrl,
      maxBytes: PAYMENT_SLIP_MAX_BYTES,
      mode: "signed" as const,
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
