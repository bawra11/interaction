import type { Registration } from "@/lib/types";
import { resolveDb, type DbOpts, type Sb } from "@/lib/supabase/db";
import type { Database } from "@/lib/supabase/database.types";

export type StoreDbOpts = DbOpts;

async function db(opts?: StoreDbOpts): Promise<Sb> {
  return resolveDb(opts);
}

/** Distinctions removed — stubs for leftover call sites in provisioning. */
export async function getApplication(_id: string, _opts?: StoreDbOpts) {
  return null;
}

export async function updateApplication(
  _id: string,
  _patch: unknown,
  _opts?: StoreDbOpts,
) {
  return null;
}

function mapRegistration(
  row: Database["public"]["Tables"]["registrations"]["Row"],
): Registration {
  return {
    id: row.id,
    user_id: row.user_id || undefined,
    member_id: row.member_id || undefined,
    program_id: row.program_id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    notes: row.notes || undefined,
    status: row.status,
    payment_status: row.payment_status,
    payment_slip_url: row.payment_slip_url || undefined,
    payment_archive_url: row.payment_archive_url || undefined,
    payment_verified_at: row.payment_verified_at || undefined,
    payment_verified_by: row.payment_verified_by || undefined,
    amount_inr: row.amount_inr,
    created_at: row.created_at,
  };
}

export async function listRegistrations(opts?: StoreDbOpts) {
  const client = await db(opts);
  const { data, error } = await client
    .from("registrations")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRegistration);
}

export async function saveRegistration(
  input: Omit<Registration, "id" | "created_at" | "status" | "payment_status"> &
    Partial<
      Pick<
        Registration,
        | "status"
        | "payment_status"
        | "user_id"
        | "member_id"
        | "payment_slip_url"
        | "payment_archive_url"
        | "payment_verified_at"
        | "payment_verified_by"
      >
    >,
  opts?: StoreDbOpts,
) {
  const client = await db(opts ?? { service: true });
  const row = {
    user_id: input.user_id ?? null,
    member_id: input.member_id ?? null,
    program_id: input.program_id,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    notes: input.notes ?? null,
    status: input.status ?? "pending",
    payment_status: input.payment_status ?? "pending",
    payment_slip_url: input.payment_slip_url ?? null,
    payment_archive_url: input.payment_archive_url ?? null,
    payment_verified_at: input.payment_verified_at ?? null,
    payment_verified_by: input.payment_verified_by ?? null,
    amount_inr: input.amount_inr,
  };
  const { data, error } = await client.from("registrations").insert(row).select("*").single();
  if (error) throw new Error(error.message);
  return mapRegistration(data);
}

export async function updateRegistration(
  id: string,
  patch: Partial<Registration>,
  opts?: StoreDbOpts,
) {
  const client = await db(opts);
  const update: Database["public"]["Tables"]["registrations"]["Update"] = {};
  if (patch.user_id !== undefined) update.user_id = patch.user_id ?? null;
  if (patch.member_id !== undefined) update.member_id = patch.member_id ?? null;
  if (patch.program_id !== undefined) update.program_id = patch.program_id;
  if (patch.full_name !== undefined) update.full_name = patch.full_name;
  if (patch.email !== undefined) update.email = patch.email;
  if (patch.phone !== undefined) update.phone = patch.phone;
  if (patch.notes !== undefined) update.notes = patch.notes ?? null;
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.payment_status !== undefined) update.payment_status = patch.payment_status;
  if (patch.payment_slip_url !== undefined) update.payment_slip_url = patch.payment_slip_url ?? null;
  if (patch.payment_archive_url !== undefined) {
    update.payment_archive_url = patch.payment_archive_url ?? null;
  }
  if (patch.payment_verified_at !== undefined) {
    update.payment_verified_at = patch.payment_verified_at ?? null;
  }
  if (patch.payment_verified_by !== undefined) {
    update.payment_verified_by = patch.payment_verified_by ?? null;
  }
  if (patch.amount_inr !== undefined) update.amount_inr = patch.amount_inr;

  const { data, error } = await client
    .from("registrations")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapRegistration(data) : null;
}

export async function getRegistration(id: string, opts?: StoreDbOpts) {
  const client = await db(opts);
  const { data, error } = await client.from("registrations").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapRegistration(data) : null;
}
