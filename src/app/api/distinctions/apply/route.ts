import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDistinctionTypeById } from "@/lib/content-store";
import {
  applicantAccountExists,
  findOrCreateApplicantMember,
  inviteApplicantAccount,
} from "@/lib/member-provisioning";
import { findOpenApplicationForDistinction, saveApplication } from "@/lib/store";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { normalizeMemberUsername } from "@/lib/types";
import {
  createOfflinePaymentSubmission,
  paymentSlipUrlSchema,
} from "@/lib/offline-payment-service";

const schema = z.object({
  distinction_type_id: z.string(),
  full_name: z.string().min(2),
  email: z.string().email(),
  username: z
    .string()
    .transform(normalizeMemberUsername)
    .pipe(z.string().regex(/^[a-z0-9_]{3,30}$/)),
  phone: z.string().min(5),
  address: z.string().optional(),
  bio: z.string().optional(),
  certificate_name: z.string().optional(),
  certificate_issuer: z.string().optional(),
  certificate_year: z.string().optional(),
  /** Legacy optional; portfolio images upload via Storage under members/{username}/. */
  image_urls: z.array(z.string()).optional(),
  payment_slip_url: paymentSlipUrlSchema.optional(),
});

async function syncMemberDetails(
  userId: string,
  body: { full_name: string; phone: string; address?: string; bio?: string },
) {
  if (!isServiceRoleConfigured()) return;
  const service = createServiceClient();
  const phone = body.phone.trim();
  const fullName = body.full_name.trim();
  await service
    .from("profiles")
    .update({
      phone,
      ...(fullName ? { full_name: fullName } : {}),
    })
    .eq("id", userId);

  if (!body.address?.trim() && !body.bio?.trim()) return;

  const memberPatch: { location?: string; bio?: string; updated_at: string } = {
    updated_at: new Date().toISOString(),
  };
  if (body.address?.trim()) memberPatch.location = body.address.trim();
  if (body.bio?.trim()) memberPatch.bio = body.bio.trim();
  await service
    .from("community_members")
    .update(memberPatch)
    .eq("user_id", userId);
}

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const dtype = await getDistinctionTypeById(body.distinction_type_id);
    if (!dtype) {
      return NextResponse.json({ error: "Invalid distinction type" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
    if (user?.email && user.email.toLowerCase() !== body.email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "Signed-in applicants must use their account email" },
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

  const existingOpen = await findOpenApplicationForDistinction(
    {
      distinctionTypeId: body.distinction_type_id,
      userId: user?.id,
      email: body.email,
    },
    { service: true },
  );
    if (existingOpen) {
      return NextResponse.json(
        {
          error:
            "You already have an open application for this distinction. Track it under My Profile or continue from Rejected to reapply.",
          code: "APPLICATION_EXISTS",
          applicationId: existingOpen.id,
        },
        { status: 409 },
      );
    }

    const member = await findOrCreateApplicantMember({
      full_name: body.full_name,
      email: body.email,
      username: body.username,
      phone: body.phone,
      address: body.address,
      bio: body.bio,
      user_id: user?.id,
    });

    let applicantUserId = user?.id;
    let inviteSent = false;
    if (!applicantUserId) {
      applicantUserId = await inviteApplicantAccount({
        memberId: member.id,
        email: body.email,
        fullName: body.full_name,
        phone: body.phone,
      });
      inviteSent = true;
    }

    const payment = createOfflinePaymentSubmission(dtype.fee_usd > 0, body.payment_slip_url);
    const app = await saveApplication(
      {
        ...body,
        image_urls: body.image_urls ?? [],
        user_id: applicantUserId,
        member_id: member.id,
        status: "applied",
        ...payment,
        locked_preview: false,
      },
      { service: true },
    );

    if (supabase && user) {
      await syncMemberDetails(user.id, body);
    }

    return NextResponse.json(
      {
        applicationId: app.id,
        memberId: member.id,
        inviteSent,
        uploadPath: `members/${member.username}/`,
      },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
