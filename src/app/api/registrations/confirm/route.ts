import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateRegistration } from "@/lib/store";
import { verifyRazorpaySignature } from "@/lib/razorpay";

const schema = z.object({
  registrationId: z.string(),
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
  demo: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());

    if (!body.demo) {
      const ok = verifyRazorpaySignature(
        body.razorpay_order_id,
        body.razorpay_payment_id,
        body.razorpay_signature
      );
      if (!ok && process.env.RAZORPAY_KEY_SECRET) {
        return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
      }
    }

    const reg = await updateRegistration(body.registrationId, {
      status: "confirmed",
      payment_status: "paid",
      razorpay_order_id: body.razorpay_order_id,
      razorpay_payment_id: body.razorpay_payment_id,
    });

    if (!reg) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, registration: reg });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
