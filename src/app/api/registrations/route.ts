import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProgramById } from "@/lib/content-store";
import { saveRegistration } from "@/lib/store";
import { getRazorpay, isRazorpayConfigured } from "@/lib/razorpay";

const schema = z.object({
  program_id: z.string(),
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const program = await getProgramById(body.program_id);
    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    // Free program — skip payment
    if (program.price_inr === 0) {
      const reg = await saveRegistration({
        ...body,
        amount_inr: 0,
        status: "confirmed",
        payment_status: "skipped",
      });
      return NextResponse.json({
        registrationId: reg.id,
        skipPayment: true,
      });
    }

    const reg = await saveRegistration({
      ...body,
      amount_inr: program.price_inr,
      status: "pending",
      payment_status: "pending",
    });

    const razorpay = getRazorpay();
    if (!razorpay || !isRazorpayConfigured()) {
      return NextResponse.json({
        registrationId: reg.id,
        demoCheckout: true,
        orderId: `demo_order_${reg.id}`,
        amount: program.price_inr * 100,
        keyId: "demo",
      });
    }

    const order = await razorpay.orders.create({
      amount: program.price_inr * 100,
      currency: "INR",
      receipt: reg.id.slice(0, 40),
      notes: {
        registrationId: reg.id,
        programId: program.id,
      },
    });

    const { updateRegistration } = await import("@/lib/store");
    await updateRegistration(reg.id, { razorpay_order_id: order.id });

    return NextResponse.json({
      registrationId: reg.id,
      orderId: order.id,
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
