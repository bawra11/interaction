import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProgramById } from "@/lib/content-store";
import { listRegistrations, saveRegistration, getRegistration, updateRegistration } from "@/lib/store";
import { createClient } from "@/lib/supabase/server";
import {
  applicantAccountExists,
  findOrCreateApplicantMember,
  inviteApplicantAccount,
} from "@/lib/member-provisioning";
import { AuthError, requireAdmin, requireUser } from "@/lib/supabase/auth";
import { normalizeMemberUsername } from "@/lib/types";
import {
  canMutateRegistration,
  canViewRegistration,
} from "@/lib/submission-acl";
import {
  createOfflinePaymentSubmission,
  paymentSlipUrlSchema,
} from "@/lib/offline-payment-service";

const schema = z.object({
  program_id: z.string(),
  full_name: z.string().min(2),
  email: z.string().email(),
  username: z
    .string()
    .transform(normalizeMemberUsername)
    .pipe(z.string().regex(/^[a-z0-9_]{3,30}$/)),
  phone: z.string().min(5),
  notes: z.string().optional(),
  payment_slip_url: paymentSlipUrlSchema.optional(),
});

export async function GET() {
  try {
    const { user, profile } = await requireUser();
    const actor = { id: user.id, email: user.email, role: profile.role };
    const registrations = await listRegistrations();
    const visible = registrations.filter((registration) =>
      canViewRegistration(registration, actor),
    );
    const enriched = await Promise.all(
      visible.map(async (registration) => ({
        ...registration,
        program_title: (await getProgramById(registration.program_id))?.title ?? "Programme",
        can_mutate: canMutateRegistration(registration.status, profile.role),
      })),
    );
    return NextResponse.json({ registrations: enriched });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const program = await getProgramById(body.program_id);
    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
    if (user?.email && user.email.toLowerCase() !== body.email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "Signed-in registrants must use their account email" },
        { status: 400 },
      );
    }
    if (!user && (await applicantAccountExists(body.email))) {
      return NextResponse.json(
        {
          error: "An IVAF account already uses this email. Sign in to continue.",
          code: "ACCOUNT_EXISTS",
        },
        { status: 409 },
      );
    }

    const member = await findOrCreateApplicantMember({
      full_name: body.full_name,
      email: body.email,
      username: body.username,
      phone: body.phone,
      user_id: user?.id,
    });
    let registrantUserId = user?.id;
    let inviteSent = false;
    if (!registrantUserId) {
      registrantUserId = await inviteApplicantAccount({
        memberId: member.id,
        email: body.email,
        fullName: body.full_name,
        phone: body.phone,
      });
      inviteSent = true;
    }

    const requiresPayment = program.price_inr > 0;
    const payment = createOfflinePaymentSubmission(requiresPayment, body.payment_slip_url);
    const reg = await saveRegistration(
      {
        program_id: body.program_id,
        full_name: body.full_name,
        email: body.email,
        phone: body.phone,
        notes: body.notes,
        user_id: registrantUserId,
        member_id: member.id,
        amount_inr: program.price_inr,
        status: requiresPayment ? "pending" : "confirmed",
        ...payment,
      },
      { service: true },
    );

    return NextResponse.json({
      registrationId: reg.id,
      awaitingVerification: requiresPayment,
      inviteSent,
      uploadPath: `members/${member.username}/`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "confirmed", "cancelled"]),
});

export async function PATCH(req: NextRequest) {
  try {
    const { profile } = await requireAdmin();
    const body = patchSchema.parse(await req.json());
    const existing = await getRegistration(body.id);
    if (!existing) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }
    if (!canMutateRegistration(existing.status, profile.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (body.status === "cancelled" && existing.status === "cancelled") {
      return NextResponse.json({ error: "Registration is already cancelled" }, { status: 409 });
    }
    const updated = await updateRegistration(body.id, { status: body.status });
    if (!updated) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }
    return NextResponse.json({ registration: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid request" },
        { status: 400 },
      );
    }
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
