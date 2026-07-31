import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  advancePaidApplicationStatus,
  verifyOfflinePayment,
} from "@/lib/offline-payment-service";
import {
  getApplication,
  getRegistration,
  updateApplication,
  updateRegistration,
} from "@/lib/store";
import { getDistinctionTypeById } from "@/lib/content-store";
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

    if (body.kind === "application") {
      const app = await getApplication(body.id);
      if (!app) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }
      // Zero-fee / already-paid: advance applied→processed or rejected→draft without slip.
      if (app.payment_status === "paid") {
        if (app.status === "rejected") {
          const dtype = await getDistinctionTypeById(app.distinction_type_id);
          if ((dtype?.reapply_fee_usd ?? 0) > 0) {
            return NextResponse.json(
              { error: "Reapply fee requires a new payment slip before verification" },
              { status: 400 },
            );
          }
        }
        const next = advancePaidApplicationStatus(app.status);
        if (!next) {
          return NextResponse.json(
            { error: "Payment is already marked as paid" },
            { status: 409 },
          );
        }
        const updated = await updateApplication(app.id, { status: next });
        if (!updated) {
          return NextResponse.json({ error: "Submission not found" }, { status: 404 });
        }
        return NextResponse.json({ submission: updated });
      }

      if (!app.payment_slip_url) {
        return NextResponse.json(
          { error: "Payment slip is missing — applicant must upload a slip to Supabase" },
          { status: 400 },
        );
      }
      if (app.status !== "applied" && app.status !== "rejected") {
        return NextResponse.json(
          { error: "Payment can only be verified from Applied or Rejected" },
          { status: 400 },
        );
      }

      const updated = await updateApplication(
        app.id,
        verifyOfflinePayment({
          adminUserId: user.id,
          kind: "application",
          paymentSlipUrl: app.payment_slip_url,
          currentStatus: app.status,
        }),
      );
      if (!updated) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }
      return NextResponse.json({ submission: updated });
    }

    const reg = await getRegistration(body.id);
    if (!reg) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }
    if (reg.payment_status === "paid") {
      return NextResponse.json({ error: "Payment is already marked as paid" }, { status: 409 });
    }
    if (!reg.payment_slip_url) {
      return NextResponse.json(
        { error: "Payment slip is missing — applicant must upload a slip to Supabase" },
        { status: 400 },
      );
    }

    const updated = await updateRegistration(
      body.id,
      verifyOfflinePayment({
        adminUserId: user.id,
        kind: "registration",
        paymentSlipUrl: reg.payment_slip_url,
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
