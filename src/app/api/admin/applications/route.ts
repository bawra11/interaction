import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApplication, listApplications, saveApplication, updateApplication } from "@/lib/store";
import { getMemberPhotos, listContentDistinctionTypes } from "@/lib/content-store";
import { certifyDistinctionApplication } from "@/lib/member-provisioning";
import { AuthError, requireAdmin, requireUser } from "@/lib/supabase/auth";
import {
  canMutateApplication,
  canViewApplication,
  isAdminRole,
} from "@/lib/submission-acl";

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

        return {
          ...app,
          portfolio_urls: portfolioUrls,
          /** FE hint: members are status-only from Applied onward; admins always true. */
          can_mutate: canMutateApplication(app.status, profile.role),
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

    const app = await saveApplication({
      distinction_type_id: dtype.id,
      full_name: body.full_name?.trim() || "Draft applicant",
      email: body.email?.trim() || "draft@example.com",
      phone: body.phone?.trim() || "",
      image_urls: [],
      status: "draft",
      payment_status: "pending",
      locked_preview: false,
    });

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
  status: z.enum(["draft", "applied", "certified"]).optional(),
  payment_status: z.enum(["pending", "failed", "skipped", "refunded"]).optional(),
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
    const { profile } = await requireAdmin();
    const body = patchSchema.parse(await req.json());

    if (body.status === "certified") {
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

    const existing = await getApplication(body.id);
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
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

    const patch: Record<string, unknown> = { ...body };
    delete patch.id;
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
