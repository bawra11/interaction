import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOfflinePayment } from "@/lib/offline-payment-service";
import {
  getApplication,
  getRegistration,
  updateApplication,
  updateRegistration,
} from "@/lib/store";
import { AuthError, requireAdmin } from "@/lib/supabase/auth";

const schema = z.object({
  kind: z.enum(["application", "registration"]),
  id: z.string().min(1),
});

function errorResponse(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Could not verify payment" },
    { status: 400 },
  );
}

export async function PATCH(request: NextRequest) {
  try {
    const { user } = await requireAdmin();
    const body = schema.parse(await request.json());
    const record =
      body.kind === "application"
        ? await getApplication(body.id)
        : await getRegistration(body.id);

    if (!record) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }
    if (record.payment_status === "paid") {
      return NextResponse.json({ error: "Payment is already marked as paid" }, { status: 409 });
    }
    if (!record.payment_slip_url) {
      return NextResponse.json(
        { error: "Payment slip is missing — applicant must upload a slip to Supabase" },
        { status: 400 },
      );
    }

    const updated =
      body.kind === "application"
        ? await updateApplication(
            body.id,
            verifyOfflinePayment({
              adminUserId: user.id,
              kind: "application",
              paymentSlipUrl: record.payment_slip_url,
            }),
          )
        : await updateRegistration(
            body.id,
            verifyOfflinePayment({
              adminUserId: user.id,
              kind: "registration",
              paymentSlipUrl: record.payment_slip_url,
            }),
          );

    if (!updated) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    return NextResponse.json({ submission: updated });
  } catch (error) {
    return errorResponse(error);
  }
}
