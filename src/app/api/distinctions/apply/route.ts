import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { saveApplication, updateApplication } from "@/lib/store";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

const schema = z.object({
  distinction_type_id: z.string(),
  full_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  address: z.string().optional(),
  bio: z.string().optional(),
  certificate_name: z.string().optional(),
  certificate_issuer: z.string().optional(),
  certificate_year: z.string().optional(),
  image_urls: z.array(z.string()).min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const dtype = DISTINCTION_TYPES.find((d) => d.id === body.distinction_type_id);
    if (!dtype) {
      return NextResponse.json({ error: "Invalid distinction type" }, { status: 400 });
    }

    const app = await saveApplication({
      ...body,
      status: "submitted",
      payment_status: "pending",
      locked_preview: false,
    });

    const origin = req.nextUrl.origin;
    const stripe = getStripe();

    if (!stripe || !isStripeConfigured()) {
      // Demo checkout: mark paid + locked preview immediately
      await updateApplication(app.id, {
        status: "paid",
        payment_status: "paid",
        locked_preview: true,
        stripe_session_id: `demo_session_${app.id}`,
      });
      return NextResponse.json({
        applicationId: app.id,
        demo: true,
        checkoutUrl: `${origin}/distinctions/success?id=${app.id}`,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${origin}/distinctions/success?id=${app.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/distinctions/apply?type=${dtype.slug}&cancelled=1`,
      customer_email: body.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(dtype.fee_usd * 100),
            product_data: {
              name: `${dtype.name} Application`,
              description: "IVAF distinction application fee (international)",
            },
          },
        },
      ],
      metadata: {
        applicationId: app.id,
        distinctionTypeId: dtype.id,
      },
    });

    await updateApplication(app.id, { stripe_session_id: session.id });

    return NextResponse.json({
      applicationId: app.id,
      checkoutUrl: session.url,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
