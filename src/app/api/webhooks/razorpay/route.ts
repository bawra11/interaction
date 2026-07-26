import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { listRegistrations, updateRegistration } from "@/lib/store";

export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const raw = await req.text();

  if (secret) {
    const signature = req.headers.get("x-razorpay-signature") || "";
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    if (expected !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  }

  try {
    const payload = JSON.parse(raw) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            order_id?: string;
            id?: string;
            status?: string;
          };
        };
      };
    };

    if (payload.event === "payment.captured") {
      const orderId = payload.payload?.payment?.entity?.order_id;
      const paymentId = payload.payload?.payment?.entity?.id;
      if (orderId) {
        const regs = await listRegistrations();
        const match = regs.find((r) => r.razorpay_order_id === orderId);
        if (match) {
          await updateRegistration(match.id, {
            status: "confirmed",
            payment_status: "paid",
            razorpay_payment_id: paymentId,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
