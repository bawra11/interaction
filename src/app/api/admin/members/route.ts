import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/supabase/auth";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import {
  deleteCommunityMember,
  inviteApplicantAccount,
  normalizeEmail,
  replaceMemberExternalDistinctions,
} from "@/lib/member-provisioning";
import {
  externalDistinctionLabels,
  isValidMemberUsername,
  normalizeMemberUsername,
} from "@/lib/types";

function errorResponse(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Invalid request";
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin();
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const service = createServiceClient();
    const { data: profiles, error } = await service
      .from("profiles")
      .select("id, email, full_name, role, phone, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const { data: members, error: membersError } = await service
      .from("community_members")
      .select("id, user_id, username, full_name, kind, active, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (membersError) throw new Error(membersError.message);

    const memberIds = (members ?? []).map((m) => m.id);
    const awardsByMember = new Map<
      string,
      { ids: string[]; labels: string[]; visibleIds: string[] }
    >();
    const externalByMember = new Map<string, string[]>();
    if (memberIds.length) {
      const { data: awards, error: awardsError } = await service
        .from("member_distinctions")
        .select("member_id, distinction_type_id, label, visible")
        .in("member_id", memberIds)
        .order("sort_order");
      if (awardsError) throw new Error(awardsError.message);
      for (const award of awards ?? []) {
        if (!award.distinction_type_id) {
          const labels = externalByMember.get(award.member_id) ?? [];
          labels.push(award.label);
          externalByMember.set(award.member_id, labels);
          continue;
        }
        const current = awardsByMember.get(award.member_id) ?? {
          ids: [],
          labels: [],
          visibleIds: [],
        };
        current.ids.push(award.distinction_type_id);
        current.labels.push(award.label);
        if (award.visible !== false) current.visibleIds.push(award.distinction_type_id);
        awardsByMember.set(award.member_id, current);
      }
    }

    const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    const rows = (members ?? []).map((member) => {
      const profile = member.user_id ? profileById.get(member.user_id) : undefined;
      const awards = awardsByMember.get(member.id);
      return {
        id: member.id,
        member_id: member.id,
        profile_id: profile?.id ?? null,
        email: profile?.email ?? null,
        full_name: member.full_name,
        role: profile?.role ?? (awards?.ids.length ? "distinguished" : "member"),
        phone: profile?.phone ?? null,
        created_at: member.created_at,
        username: member.username,
        active: member.active,
        has_account: Boolean(profile),
        distinction_type_ids: awards?.ids ?? [],
        visible_distinction_type_ids: awards?.visibleIds ?? [],
        distinctions: awards?.labels ?? [],
        external_distinctions: externalByMember.get(member.id) ?? [],
        media_folder: `members/${member.username}/`,
      };
    });

    return NextResponse.json({ members: rows });
  } catch (err) {
    return errorResponse(err);
  }
}

const patchSchema = z
  .object({
    profile_id: z.string().uuid().nullable().optional(),
    member_id: z.string().min(1),
    /** Explicit roles only. Distinguished is derived from awards. */
    role: z.enum(["admin", "member"]).optional(),
    username: z.string().optional(),
    active: z.boolean().optional(),
    email: z.string().email().optional(),
    /**
     * Directory cover (`avatar_url`). Empty string clears.
     * Non-empty must match one of this member's uploaded gallery photo URLs.
     */
    avatar_url: z.union([z.string().url(), z.literal("")]).optional(),
    /** Free-text forum tags (not linked to Applications / IVAF awards). */
    external_distinctions: z.array(z.string()).optional(),
    /** Show/hide a peer testimonial on the public portfolio. */
    testimonial_visibility: z
      .object({
        testimonial_id: z.string().min(1),
        visible: z.boolean(),
      })
      .optional(),
    /** Show/hide an Application-awarded distinction badge (does not change mapping). */
    distinction_visibility: z
      .object({
        distinction_type_id: z.enum(["dt-aivf", "dt-fivf", "dt-mivf", "dt-hon-ivaf"]),
        visible: z.boolean(),
      })
      .optional(),
  })
  .refine(
    (body) =>
      body.role !== undefined ||
      body.username !== undefined ||
      body.active !== undefined ||
      body.email !== undefined ||
      body.avatar_url !== undefined ||
      body.external_distinctions !== undefined ||
      body.testimonial_visibility !== undefined ||
      body.distinction_visibility !== undefined,
    { message: "No changes supplied" },
  );

export async function PATCH(req: NextRequest) {
  try {
    const { user } = await requireAdmin();
    const body = patchSchema.parse(await req.json());
    if (body.profile_id === user.id && body.role && body.role !== "admin") {
      return NextResponse.json({ error: "You cannot remove your own admin access" }, { status: 400 });
    }
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }

    const service = createServiceClient();
    let profileId = body.profile_id ?? null;

    if (body.email !== undefined) {
      const { data: member, error: memberError } = await service
        .from("community_members")
        .select("id, user_id, full_name")
        .eq("id", body.member_id)
        .maybeSingle();
      if (memberError) throw new Error(memberError.message);
      if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });
      if (member.user_id) {
        return NextResponse.json({ error: "This member already has a login account" }, { status: 409 });
      }

      const email = normalizeEmail(body.email);
      const { data: existingProfile, error: profileError } = await service
        .from("profiles")
        .select("id")
        .ilike("email", email)
        .maybeSingle();
      if (profileError) throw new Error(profileError.message);

      if (existingProfile) {
        const { data: linkedMember, error: linkedError } = await service
          .from("community_members")
          .select("id")
          .eq("user_id", existingProfile.id)
          .maybeSingle();
        if (linkedError) throw new Error(linkedError.message);
        if (linkedMember) {
          return NextResponse.json(
            { error: "That email already belongs to another member" },
            { status: 409 },
          );
        }
        const { error: linkError } = await service
          .from("community_members")
          .update({ user_id: existingProfile.id, updated_at: new Date().toISOString() })
          .eq("id", member.id);
        if (linkError) throw new Error(linkError.message);
        profileId = existingProfile.id;
      } else {
        profileId = await inviteApplicantAccount({
          memberId: member.id,
          email,
          fullName: member.full_name,
        });
      }
    }

    if (body.role !== undefined) {
      if (!profileId) {
        return NextResponse.json({ error: "This member does not have a login account" }, { status: 400 });
      }
      const { data, error } = await service
        .from("profiles")
        .update({ role: body.role })
        .eq("id", profileId)
        .select("id")
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (body.username !== undefined || body.active !== undefined) {
      const memberPatch: { username?: string; active?: boolean; updated_at: string } = {
        updated_at: new Date().toISOString(),
      };
      if (body.username !== undefined) {
        const username = normalizeMemberUsername(body.username);
        if (!isValidMemberUsername(username)) {
          return NextResponse.json(
            { error: "Username must be 3–30 lowercase letters, numbers, or underscores" },
            { status: 400 },
          );
        }
        memberPatch.username = username;
      }
      if (body.active !== undefined) memberPatch.active = body.active;

      const { data, error } = await service
        .from("community_members")
        .update(memberPatch)
        .eq("id", body.member_id)
        .select("id")
        .maybeSingle();
      if (error?.code === "23505") {
        return NextResponse.json({ error: "That username is already taken" }, { status: 409 });
      }
      if (error) throw new Error(error.message);
      if (!data) return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (body.distinction_visibility !== undefined) {
      const { distinction_type_id, visible } = body.distinction_visibility;
      const { data, error } = await service
        .from("member_distinctions")
        .update({ visible })
        .eq("member_id", body.member_id)
        .eq("distinction_type_id", distinction_type_id)
        .select("id")
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) {
        return NextResponse.json(
          { error: "Award not found — grant distinctions from Applications" },
          { status: 404 },
        );
      }
    }

    if (body.external_distinctions !== undefined) {
      const { data: member, error: memberError } = await service
        .from("community_members")
        .select("id")
        .eq("id", body.member_id)
        .maybeSingle();
      if (memberError) throw new Error(memberError.message);
      if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });
      await replaceMemberExternalDistinctions(
        body.member_id,
        externalDistinctionLabels(body.external_distinctions),
      );
    }

    if (body.testimonial_visibility !== undefined) {
      const { testimonial_id, visible } = body.testimonial_visibility;
      const { data, error } = await service
        .from("member_testimonials")
        .update({ visible })
        .eq("id", testimonial_id)
        .eq("member_id", body.member_id)
        .select("id")
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
    }

    if (body.avatar_url !== undefined) {
      const nextAvatar = body.avatar_url === "" ? null : body.avatar_url;
      if (nextAvatar) {
        const { data: photos, error: photosError } = await service
          .from("gallery_items")
          .select("image_url")
          .eq("member_id", body.member_id);
        if (photosError) throw new Error(photosError.message);
        const owned = (photos ?? []).some((photo) => photo.image_url === nextAvatar);
        if (!owned) {
          return NextResponse.json(
            { error: "Cover photo must be one of this member's uploaded photos" },
            { status: 400 },
          );
        }
      }
      const { data, error } = await service
        .from("community_members")
        .update({ avatar_url: nextAvatar, updated_at: new Date().toISOString() })
        .eq("id", body.member_id)
        .select("id")
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}

const deleteSchema = z.object({
  member_id: z.string().min(1),
});

export async function DELETE(req: NextRequest) {
  try {
    const { user } = await requireAdmin();
    const body = deleteSchema.parse(await req.json());
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const result = await deleteCommunityMember(body.member_id, user.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return errorResponse(err);
  }
}
