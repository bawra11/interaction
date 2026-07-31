import type { CommunityMember, Profile, UserRole } from "@/lib/types";
import { hasMinimumRole } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export type AuthContext = {
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>;
  user: { id: string; email: string };
  profile: Profile;
};

export async function requireUser(): Promise<AuthContext> {
  const supabase = await createClient();
  if (!supabase) {
    throw new AuthError("Supabase is not configured", 503);
  }
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new AuthError("Sign in required", 401);
  }
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) {
    throw new AuthError("Profile not found", 403);
  }
  return {
    supabase,
    user: { id: user.id, email: user.email ?? "" },
    profile: profile as Profile,
  };
}

/** Hierarchy-aware ACL for actions/API routes. */
export async function requireMinimumRole(required: UserRole): Promise<AuthContext> {
  const ctx = await requireUser();
  if (!hasMinimumRole(ctx.profile.role, required)) {
    throw new AuthError("Insufficient permissions", 403);
  }
  return ctx;
}

export async function requireAdmin(): Promise<AuthContext> {
  return requireMinimumRole("admin");
}

export async function requireRole(roles: UserRole[]): Promise<AuthContext> {
  const ctx = await requireUser();
  if (!roles.includes(ctx.profile.role)) {
    throw new AuthError("Insufficient permissions", 403);
  }
  return ctx;
}

export type MemberAuthContext = AuthContext & {
  member: CommunityMember & { user_id: string };
};

/** Resolve the community member linked to the signed-in auth user. */
export async function requireLinkedMember(
  opts?: { minimumRole?: UserRole },
): Promise<MemberAuthContext> {
  const ctx = opts?.minimumRole
    ? await requireMinimumRole(opts.minimumRole)
    : await requireUser();

  const { data, error } = await ctx.supabase
    .from("community_members")
    .select("*")
    .eq("user_id", ctx.user.id)
    .maybeSingle();
  if (error) throw new AuthError(error.message, 500);
  if (!data) {
    throw new AuthError("Link your account to a community member profile", 403);
  }

  return {
    ...ctx,
    member: data as CommunityMember & { user_id: string },
  };
}

/** Prefer user session; fall back to service role for public SSR reads. */
export async function getDbClient() {
  const supabase = await createClient();
  if (supabase) return supabase;
  if (isServiceRoleConfigured()) return createServiceClient();
  throw new Error(
    "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

/** Always use service role for trusted server mutations (webhooks, payment confirm). */
export function getServiceDb() {
  return createServiceClient();
}
