import { randomUUID } from "crypto";
import type { DistinctionApplication } from "@/lib/types";
import {
  coerceDistinctionTags,
  deriveMemberKindFromDistinctions,
  distinctionTypeToTag,
  isValidMemberUsername,
  normalizeDistinctionTag,
  normalizeMemberUsername,
  resolveCanonicalDistinctionId,
  CANONICAL_DISTINCTION_LABELS,
} from "@/lib/types";
import { MEDIA_BUCKET } from "@/lib/media/constants";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

type ServiceClient = ReturnType<typeof createServiceClient>;
type MemberRow = Database["public"]["Tables"]["community_members"]["Row"];

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function assertUsernameAvailable(
  client: ServiceClient,
  username: string,
  excludeMemberId?: string,
) {
  const { data, error } = await client
    .from("community_members")
    .select("id")
    .ilike("username", username)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data && data.id !== excludeMemberId) {
    throw new Error("That username is already taken");
  }
}

async function getMemberByUserId(client: ServiceClient, userId: string) {
  const { data, error } = await client
    .from("community_members")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as MemberRow | null;
}

async function getMemberById(client: ServiceClient, memberId: string) {
  const { data, error } = await client
    .from("community_members")
    .select("*")
    .eq("id", memberId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as MemberRow | null;
}

async function getMemberFromPriorApplication(client: ServiceClient, email: string) {
  const normalized = normalizeEmail(email);
  const { data, error } = await client
    .from("distinction_applications")
    .select("member_id")
    .not("member_id", "is", null)
    .ilike("email", normalized)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.member_id) return null;
  return getMemberById(client, data.member_id);
}

export interface ApplicantMemberInput {
  full_name: string;
  email: string;
  username: string;
  phone?: string;
  address?: string;
  bio?: string;
  user_id?: string;
}

/** Create or reuse an inactive member profile for a distinction applicant. */
export async function findOrCreateApplicantMember(input: ApplicantMemberInput) {
  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to provision member profiles");
  }
  const client = createServiceClient();
  const fullName = input.full_name.trim();
  const username = normalizeMemberUsername(input.username);
  if (!isValidMemberUsername(username)) {
    throw new Error("Username must be 3–30 lowercase letters, numbers, or underscores");
  }
  const phone = input.phone?.trim() || "";

  let member: MemberRow | null = null;
  if (input.user_id) {
    member = await getMemberByUserId(client, input.user_id);
  }
  if (!member) {
    member = await getMemberFromPriorApplication(client, input.email);
  }

  const now = new Date().toISOString();
  if (member) {
    if (!input.user_id) {
      throw new Error("This username already exists. Sign in to continue the application.");
    }
    const usernameChanged = username !== member.username;
    const ownsMember = Boolean(
      input.user_id && (!member.user_id || member.user_id === input.user_id),
    );
    if (usernameChanged && !ownsMember) {
      throw new Error("This profile already has a different username");
    }
    if (usernameChanged) {
      await assertUsernameAvailable(client, username, member.id);
    }
    const patch: Database["public"]["Tables"]["community_members"]["Update"] = {
      full_name: fullName || member.full_name,
      bio: input.bio?.trim() || member.bio || "",
      location: input.address?.trim() || member.location,
      updated_at: now,
    };
    if (usernameChanged) patch.username = username;
    if (input.user_id && !member.user_id) patch.user_id = input.user_id;
    const { data, error } = await client
      .from("community_members")
      .update(patch)
      .eq("id", member.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    member = data as MemberRow;

    if (input.user_id) {
      await client
        .from("profiles")
        .update({ full_name: fullName || undefined, phone: phone || undefined })
        .eq("id", input.user_id);
    }
    return member;
  }

  const id = `cm-${randomUUID()}`;
  await assertUsernameAvailable(client, username);
  const row: Database["public"]["Tables"]["community_members"]["Insert"] = {
    id,
    username,
    kind: "member",
    full_name: fullName,
    bio: input.bio?.trim() || "",
    location: input.address?.trim() || null,
    active: false,
    sort_order: 9999,
    user_id: input.user_id ?? null,
    updated_at: now,
  };
  const { data, error } = await client.from("community_members").insert(row).select("*").single();
  if (error) {
    if (error.code === "23505" && error.message.includes("username")) {
      throw new Error("That username is already taken");
    }
    throw new Error(error.message);
  }
  const created = data as MemberRow;
  return created;
}

/** Ensure an application has an inactive linked member (admin drafts often lack one). */
export async function ensureMemberForApplication(app: DistinctionApplication) {
  if (app.member_id) {
    if (!isServiceRoleConfigured()) throw new Error("Service role is required");
    const client = createServiceClient();
    const existing = await getMemberById(client, app.member_id);
    if (existing) return existing;
  }

  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to provision member profiles");
  }
  const client = createServiceClient();
  const emailLocal = normalizeEmail(app.email).split("@")[0] || "member";
  const fromName = normalizeMemberUsername(app.full_name);
  let base = normalizeMemberUsername(emailLocal) || fromName || "member";
  if (base.length < 3) base = `${base}ivaf`.slice(0, 30);
  let username = base.slice(0, 30);
  let suffix = 0;
  while (!(await isUsernameFree(client, username))) {
    suffix += 1;
    const tail = `_${suffix}`;
    username = `${base.slice(0, Math.max(3, 30 - tail.length))}${tail}`;
    if (suffix > 50) throw new Error("Could not allocate a unique username for this applicant");
  }

  const now = new Date().toISOString();
  const id = `cm-${randomUUID()}`;
  const row: Database["public"]["Tables"]["community_members"]["Insert"] = {
    id,
    username,
    kind: "member",
    full_name: app.full_name.trim() || "Applicant",
    bio: app.bio?.trim() || "",
    location: app.address?.trim() || null,
    active: false,
    sort_order: 9999,
    user_id: app.user_id ?? null,
    updated_at: now,
  };
  const { data, error } = await client.from("community_members").insert(row).select("*").single();
  if (error) throw new Error(error.message);

  // Distinction applications removed — no application row to link.
  return data as MemberRow;
}

async function isUsernameFree(client: ServiceClient, username: string) {
  const { data, error } = await client
    .from("community_members")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return !data;
}

/**
 * Self-serve: claim a username and create an inactive community_members row,
 * or update username on an existing linked member. Does not require apply/register.
 */
export async function claimOrUpdateOwnMemberUsername(input: {
  userId: string;
  fullName: string;
  username: string;
}) {
  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to provision member profiles");
  }
  const client = createServiceClient();
  const username = normalizeMemberUsername(input.username);
  if (!isValidMemberUsername(username)) {
    throw new Error("Username must be 3–30 lowercase letters, numbers, or underscores");
  }
  const fullName = input.fullName.trim() || "Member";
  const now = new Date().toISOString();

  const existing = await getMemberByUserId(client, input.userId);
  if (existing) {
    if (existing.username === username) return existing;
    await assertUsernameAvailable(client, username, existing.id);
    const { data, error } = await client
      .from("community_members")
      .update({ username, updated_at: now })
      .eq("id", existing.id)
      .eq("user_id", input.userId)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") throw new Error("That username is already taken");
      throw new Error(error.message);
    }
    return data as MemberRow;
  }

  await assertUsernameAvailable(client, username);
  const id = `cm-${randomUUID()}`;
  const row: Database["public"]["Tables"]["community_members"]["Insert"] = {
    id,
    username,
    kind: "member",
    full_name: fullName,
    bio: "",
    location: null,
    active: false,
    sort_order: 9999,
    user_id: input.userId,
    updated_at: now,
  };
  const { data, error } = await client.from("community_members").insert(row).select("*").single();
  if (error) {
    if (error.code === "23505" && error.message.includes("username")) {
      throw new Error("That username is already taken");
    }
    if (error.code === "23505" && error.message.includes("user_id")) {
      throw new Error("This account is already linked to a member profile");
    }
    throw new Error(error.message);
  }
  return data as MemberRow;
}

async function findAuthUserByEmail(client: ServiceClient, email: string) {
  const normalized = normalizeEmail(email);
  const { data, error } = await client
    .from("profiles")
    .select("id, email")
    .ilike("email", normalized)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return { id: data.id, email: data.email };
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function applicantAccountExists(email: string) {
  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to check applicant accounts");
  }
  return Boolean(await findAuthUserByEmail(createServiceClient(), email));
}

export async function inviteApplicantAccount(input: {
  memberId: string;
  email: string;
  fullName: string;
  phone?: string;
}) {
  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to invite applicant accounts");
  }

  const client = createServiceClient();
  if (await findAuthUserByEmail(client, input.email)) {
    throw new Error("An IVAF account already uses this email. Sign in to continue.");
  }

  const email = normalizeEmail(input.email);
  const meta = {
    full_name: input.fullName.trim(),
    member_id: input.memberId,
  };
  const { data, error } = await client.auth.admin.inviteUserByEmail(email, {
    data: meta,
    redirectTo: `${siteUrl()}/auth/callback?next=/auth/claim`,
  });

  let userId = data.user?.id;
  if (error || !userId) {
    // Invite email can fail on provider rate limits; still provision the account
    // so registration is not blocked. Claim / recovery can set the password later.
    const msg = (error?.message || "").toLowerCase();
    const rateLimited = /rate limit|over_email_send_rate_limit|error sending|unable to send/.test(
      msg,
    );
    if (error && !rateLimited) throw new Error(error.message);

    const { data: created, error: createError } = await client.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: meta,
    });
    if (createError) throw new Error(createError.message || error?.message || "Invite failed");
    userId = created.user?.id;
  }
  if (!userId) throw new Error("The applicant account could not be created");

  const { error: profileError } = await client
    .from("profiles")
    .update({
      full_name: input.fullName.trim(),
      phone: input.phone?.trim() || undefined,
    })
    .eq("id", userId);
  if (profileError) throw new Error(profileError.message);

  const { error: memberError } = await client
    .from("community_members")
    .update({ user_id: userId, updated_at: new Date().toISOString() })
    .eq("id", input.memberId);
  if (memberError) throw new Error(memberError.message);

  return userId;
}

/** Distinctions removed. */
export async function awardMemberDistinction(_input: {
  memberId: string;
  distinctionTypeId: string;
  applicationId?: string;
}) {
  return null;
}

/** Distinctions removed. */
export async function replaceMemberAwards(_memberId: string, _distinctionTypeIds: string[]) {
  return;
}

/** Distinctions removed. */
export async function replaceMemberExternalDistinctions(_memberId: string, _labels: string[]) {
  return;
}

export type CertifyResult = {
  application: DistinctionApplication;
  memberId: string;
  inviteSent: boolean;
  linkedExistingAccount: boolean;
};

/** Activate member, award the application distinction, and invite when needed. */
export async function certifyDistinctionApplication(_applicationId: string): Promise<CertifyResult> {
  throw new Error("Distinctions were removed from Goonj Gufa");
}

/**
 * Hard-delete a community member and related data.
 * Removes photos, awards, applications, registrations, Storage objects, and the login account when linked.
 */
export async function deleteCommunityMember(memberId: string, actorUserId: string) {
  if (!isServiceRoleConfigured()) {
    throw new Error("Service role is required to delete members");
  }
  const client = createServiceClient();

  const { data: member, error: memberError } = await client
    .from("community_members")
    .select("id, user_id, username, full_name")
    .eq("id", memberId)
    .maybeSingle();
  if (memberError) throw new Error(memberError.message);
  if (!member) throw new Error("Member not found");
  if (member.user_id && member.user_id === actorUserId) {
    throw new Error("You cannot delete your own account");
  }

  const { data: assets, error: assetsError } = await client
    .from("member_media_assets")
    .select("storage_path")
    .eq("member_id", memberId);
  if (assetsError) throw new Error(assetsError.message);

  const { data: photos, error: photosError } = await client
    .from("gallery_items")
    .select("id")
    .eq("member_id", memberId);
  if (photosError) throw new Error(photosError.message);

  if (photos?.length) {
    const photoIds = photos.map((p) => p.id);
    const { error: votesError } = await client.from("gallery_votes").delete().in("photo_id", photoIds);
    if (votesError) throw new Error(votesError.message);
    const { error: galleryError } = await client.from("gallery_items").delete().eq("member_id", memberId);
    if (galleryError) throw new Error(galleryError.message);
  }

  const { error: appsError } = await client
    .from("distinction_applications")
    .delete()
    .eq("member_id", memberId);
  if (appsError) throw new Error(appsError.message);

  const { error: regsError } = await client.from("registrations").delete().eq("member_id", memberId);
  if (regsError) throw new Error(regsError.message);

  const storagePaths = (assets ?? []).map((a) => a.storage_path).filter(Boolean);
  if (member.username) {
    const folder = `members/${member.username}`;
    const { data: listed, error: listError } = await client.storage.from(MEDIA_BUCKET).list(folder, {
      limit: 1000,
    });
    if (!listError && listed?.length) {
      for (const entry of listed) {
        if (entry.name) storagePaths.push(`${folder}/${entry.name}`);
      }
    }
  }
  if (storagePaths.length) {
    const unique = Array.from(new Set(storagePaths));
    const { error: storageError } = await client.storage.from(MEDIA_BUCKET).remove(unique);
    if (storageError) throw new Error(storageError.message);
  }

  const linkedUserId = member.user_id;
  const { error: deleteMemberError } = await client
    .from("community_members")
    .delete()
    .eq("id", memberId);
  if (deleteMemberError) throw new Error(deleteMemberError.message);

  if (linkedUserId) {
    const { error: authError } = await client.auth.admin.deleteUser(linkedUserId);
    if (authError) throw new Error(authError.message);
  }

  return { id: memberId, full_name: member.full_name };
}

export { coerceDistinctionTags, deriveMemberKindFromDistinctions };
