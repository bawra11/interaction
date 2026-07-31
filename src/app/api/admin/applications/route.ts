import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApplication, listApplications, saveApplication, updateApplication } from "@/lib/store";
import { getDistinctionTypeById, getMemberPhotos, listContentDistinctionTypes } from "@/lib/content-store";
import { certifyDistinctionApplication } from "@/lib/member-provisioning";
import { AuthError, requireAdmin, requireUser } from "@/lib/supabase/auth";
import {
  canMemberReapply,
  canMutateApplication,
  canUploadReapplySlip,
  canViewApplication,
  isAdminRole,
  ownsApplication,
} from "@/lib/submission-acl";
import {
  createOfflinePaymentSubmission,
  paymentSlipUrlSchema,
} from "@/lib/offline-payment-service";

function authErrorResponse(err: unknown) {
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

export async function GET() {
  try {
    const { user, profile } = await requireUser();
    const actor = { id: user.id, email: user.email, role: profile.role };
    const apps = await listApplications();
    const visible = apps.filter((a) => canViewApplication(a, actor));

    const enriched = await Promise.all(
      visible.map(async (app) => {
        const photos = app.member_id
          ? await getMemberPhotos(app.member_id, {
              includeUnpublished: isAdminRole(profile.role),
            })
          : [];
        const portfolioUrls = photos.map((p) => p.image_url).filter(Boolean);
        const dtype = await getDistinctionTypeById(app.distinction_type_id);

        return {
          ...app,
          portfolio_urls: portfolioUrls,
          reapply_fee_usd: dtype?.reapply_fee_usd ?? 0,
          /** FE hint: members are status-only from Applied onward; admins always true. */
          can_mutate: canMutateApplication(app.status, profile.role),
          can_reapply: canMemberReapply(app.status, app.payment_status, profile.role),
          can_upload_reapply_slip: canUploadReapplySlip(app.status, profile.role),
        };
      }),
    );

    return NextResponse.json({ applications: enriched });
  } catch (err) {
    return authErrorResponse(err);
  }
}

const createDraftSchema = z.object({
  distinction_type_id: z.string().optional(),
  full_name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = createDraftSchema.parse(await req.json().catch(() => ({})));
    const types = await listContentDistinctionTypes();
    const dtype =
      types.find((d) => d.id === body.distinction_type_id && d.active) ??
      types.find((d) => d.active) ??
      types[0];
    if (!dtype) {
      return NextResponse.json({ error: "No distinction types available" }, { status: 400 });
    }

    const app = await saveApplication(
      {
        distinction_type_id: dtype.id,
        full_name: body.full_name?.trim() || "Draft applicant",
        email: body.email?.trim() || "draft@example.com",
        phone: body.phone?.trim() || "",
        image_urls: [],
        status: "draft",
        payment_status: "pending",
        locked_preview: false,
      },
      { service: true },
    );

    return NextResponse.json({ application: app }, { status: 201 });
  } catch (err) {
    return authErrorResponse(err);
  }
}

const emptyableHttpsUrl = z.union([
  z
    .string()
    .trim()
    .url()
    .refine((value) => value.startsWith("https://"), "Must be an https URL"),
  z.literal(""),
  z.null(),
]);

const patchSchema = z.object({
  id: z.string(),
  /** Member: reapply from draft → processed; start_reapply when fee is 0. */
  action: z.enum(["reapply", "start_reapply", "upload_reapply_slip"]).optional(),
  status: z.enum(["draft", "applied", "processed", "certified", "rejected"]).optional(),
  payment_status: z.enum(["pending", "failed", "skipped", "refunded", "paid"]).optional(),
  locked_preview: z.boolean().optional(),
  distinction_type_id: z.string().min(1).optional(),
  full_name: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().optional(),
  address: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  certificate_name: z.string().nullable().optional(),
  certificate_issuer: z.string().nullable().optional(),
  certificate_year: z.string().nullable().optional(),
  certificate_file_url: emptyableHttpsUrl.optional(),
  payment_slip_url: emptyableHttpsUrl.optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const { user, profile } = await requireUser();
    const body = patchSchema.parse(await req.json());
    const existing = await getApplication(body.id);
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const actor = { id: user.id, email: user.email, role: profile.role };
    const admin = isAdminRole(profile.role);
    if (!admin && !ownsApplication(existing, actor)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // --- Member actions ---
    if (!admin) {
      if (body.action === "reapply") {
        if (!canMemberReapply(existing.status, existing.payment_status, profile.role)) {
          return NextResponse.json(
            {
              error:
                "Reapply is only available from Draft after the reapply fee is verified.",
            },
            { status: 400 },
          );
        }
        const updated = await updateApplication(body.id, { status: "processed" });
        return NextResponse.json({ application: updated });
      }

      if (body.action === "start_reapply") {
        if (existing.status !== "rejected") {
          return NextResponse.json(
            { error: "Start reapply is only available when Rejected" },
            { status: 400 },
          );
        }
        const dtype = await getDistinctionTypeById(existing.distinction_type_id);
        const fee = dtype?.reapply_fee_usd ?? 0;
        if (fee > 0) {
          return NextResponse.json(
            { error: "Upload a reapply payment slip for admin verification first" },
            { status: 400 },
          );
        }
        const updated = await updateApplication(body.id, {
          status: "draft",
          payment_status: "paid",
        });
        return NextResponse.json({ application: updated });
      }

      if (body.action === "upload_reapply_slip" || body.payment_slip_url) {
        if (!canUploadReapplySlip(existing.status, profile.role)) {
          return NextResponse.json(
            { error: "Payment slip can only be updated when Rejected" },
            { status: 403 },
          );
        }
        const dtype = await getDistinctionTypeById(existing.distinction_type_id);
        const fee = dtype?.reapply_fee_usd ?? 0;
        if (fee <= 0) {
          return NextResponse.json(
            { error: "No reapply fee for this distinction — use Start reapply" },
            { status: 400 },
          );
        }
        const slip = paymentSlipUrlSchema.parse(
          body.payment_slip_url === "" || body.payment_slip_url === null
            ? undefined
            : body.payment_slip_url,
        );
        const payment = createOfflinePaymentSubmission(true, slip);
        const updated = await updateApplication(body.id, {
          payment_slip_url: payment.payment_slip_url,
          payment_status: "pending",
          payment_archive_url: undefined,
          payment_verified_at: undefined,
          payment_verified_by: undefined,
        });
        return NextResponse.json({ application: updated });
      }

      // Field edits only in draft
      if (existing.status !== "draft") {
        return NextResponse.json(
          {
            error:
              "Applications cannot be edited after they leave Draft. Contact IVAF if you need a change.",
          },
          { status: 403 },
        );
      }

      const memberPatch: Record<string, unknown> = {};
      for (const key of [
        "full_name",
        "phone",
        "address",
        "bio",
        "certificate_name",
        "certificate_issuer",
        "certificate_year",
        "certificate_file_url",
      ] as const) {
        if (body[key] !== undefined) memberPatch[key] = body[key];
      }
      if (memberPatch.certificate_file_url === "") memberPatch.certificate_file_url = null;
      const updated = await updateApplication(body.id, memberPatch);
      return NextResponse.json({ application: updated });
    }

    // --- Admin ---
    if (body.status === "certified") {
      if (existing.status !== "processed") {
        return NextResponse.json(
          { error: "Award is only available from Processed" },
          { status: 400 },
        );
      }
      const result = await certifyDistinctionApplication(body.id);
      return NextResponse.json({
        application: result.application,
        certification: {
          memberId: result.memberId,
          inviteSent: result.inviteSent,
          linkedExistingAccount: result.linkedExistingAccount,
        },
      });
    }

    if (body.status === "rejected") {
      if (existing.status !== "processed") {
        return NextResponse.json(
          { error: "Reject is only available from Processed" },
          { status: 400 },
        );
      }
      const dtype = await getDistinctionTypeById(existing.distinction_type_id);
      const fee = dtype?.reapply_fee_usd ?? 0;
      const updated = await updateApplication(body.id, {
        status: "rejected",
        // Require a fresh reapply payment (or start_reapply when fee is 0).
        payment_status: fee > 0 ? "pending" : "paid",
        payment_slip_url: fee > 0 ? "" : existing.payment_slip_url,
        payment_archive_url: "",
        payment_verified_at: "",
        payment_verified_by: "",
      });
      return NextResponse.json({ application: updated });
    }

    if (!canMutateApplication(existing.status, profile.role)) {
      return NextResponse.json(
        {
          error:
            "Applications cannot be edited after they reach Applied. Admins retain full access.",
        },
        { status: 403 },
      );
    }

    if (body.distinction_type_id !== undefined && existing.status !== "draft") {
      return NextResponse.json(
        {
          error:
            "Distinction pathway can only be remapped while the application is still a draft. Manage multiple awards on Members.",
        },
        { status: 400 },
      );
    }

    if (body.status === "processed" && existing.status !== "applied" && existing.status !== "draft") {
      return NextResponse.json(
        { error: "Processed can only be set from Applied or Draft" },
        { status: 400 },
      );
    }

    const patch: Record<string, unknown> = { ...body };
    delete patch.id;
    delete patch.action;
    for (const key of ["certificate_file_url", "payment_slip_url"] as const) {
      if (patch[key] === "") patch[key] = null;
    }
    const updated = await updateApplication(body.id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ application: updated });
  } catch (err) {
    return authErrorResponse(err);
  }
}
