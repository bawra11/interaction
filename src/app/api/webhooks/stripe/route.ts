import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { updateApplication } from "@/lib/store";

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const raw = await req.text();

  try {
    const event = stripe.webhooks.constructEvent(raw, signature, secret);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as {
        id: string;
        metadata?: { applicationId?: string };
        payment_status?: string;
      };
      const applicationId = session.metadata?.applicationId;
      if (applicationId && session.payment_status === "paid") {
        await updateApplication(applicationId, {
          status: "paid",
          payment_status: "paid",
          locked_preview: true,
          stripe_session_id: session.id,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
