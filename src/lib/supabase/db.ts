import { createClient as createServerSupabase } from "@/lib/supabase/server";
import {
  createAnonClient,
  createServiceClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";

export type Sb = ReturnType<typeof createServiceClient>;

export type DbOpts = {
  /** Explicit service-role bypass — privileged flows only. */
  service?: boolean;
  /** Prefer an already-resolved client (e.g. AuthContext.supabase). */
  client?: Sb;
  /** Force anon key (public catalog) — skips cookie session. */
  anon?: boolean;
};

async function trySessionClient(): Promise<Sb | null> {
  try {
    const session = await createServerSupabase();
    return session ? (session as unknown as Sb) : null;
  } catch {
    return null;
  }
}

/** Session cookie client if present, otherwise anon. Never picks service role. */
export async function getRequestDb(): Promise<Sb> {
  const session = await trySessionClient();
  if (session) return session;
  const anon = createAnonClient();
  if (anon) return anon as unknown as Sb;
  throw new Error(
    "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

function requireAnonDb(): Sb {
  const anon = createAnonClient();
  if (!anon) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return anon as unknown as Sb;
}

/** Explicit service-role client for provisioning, certify, invite, seed. */
export function requireServiceDb(): Sb {
  if (!isServiceRoleConfigured()) {
    throw new Error(
      "Supabase service role is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return createServiceClient();
}

/** Resolve client: explicit client → service → anon-only → session → anon. */
export async function resolveDb(opts?: DbOpts): Promise<Sb> {
  if (opts?.client) return opts.client;
  if (opts?.service) return requireServiceDb();
  if (opts?.anon) return requireAnonDb();
  return getRequestDb();
}
