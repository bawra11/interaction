import type { DistinctionApplication, Registration } from "@/lib/types";
import { OPEN_APPLICATION_STATUSES } from "@/lib/types";
import { resolveDb, type DbOpts, type Sb } from "@/lib/supabase/db";
import type { Database } from "@/lib/supabase/database.types";

export type StoreDbOpts = DbOpts;

async function db(opts?: StoreDbOpts): Promise<Sb> {
  return resolveDb(opts);
}

async function loadApplicationImages(client: Sb, applicationIds: string[]) {
  const map = new Map<string, string[]>();
  if (!applicationIds.length) return map;
  const { data, error } = await client
    .from("application_images")
    .select("application_id, image_url, sort_order")
    .in("application_id", applicationIds)
    .order("sort_order");
  if (error) throw new Error(error.message);
  for (const row of data ?? []) {
    const list = map.get(row.application_id) ?? [];
    list.push(row.image_url);
    map.set(row.application_id, list);
  }
  return map;
}

async function replaceApplicationImages(client: Sb, applicationId: string, imageUrls: string[]) {
  const { error: clearError } = await client
    .from("application_images")
    .delete()
    .eq("application_id", applicationId);
  if (clearError) throw new Error(clearError.message);
  const rows = imageUrls
    .map((url) => url.trim())
    .filter(Boolean)
    .map((image_url, index) => ({
      application_id: applicationId,
      image_url,
      sort_order: index,
    }));
  if (!rows.length) return;
  const { error } = await client.from("application_images").insert(rows);
  if (error) throw new Error(error.message);
}

function mapApplication(
  row: Database["public"]["Tables"]["distinction_applications"]["Row"],
  imageUrls: string[] = [],
): DistinctionApplication {
  return {
    id: row.id,
    user_id: row.user_id || undefined,
    member_id: row.member_id || undefined,
    distinction_type_id: row.distinction_type_id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    address: row.address || undefined,
    bio: row.bio || undefined,
    certificate_name: row.certificate_name || undefined,
    certificate_issuer: row.certificate_issuer || undefined,
    certificate_year: row.certificate_year || undefined,
    certificate_file_url: row.certificate_file_url || undefined,
    image_urls: imageUrls,
    status: row.status,
    payment_status: row.payment_status,
    payment_slip_url: row.payment_slip_url || undefined,
    payment_archive_url: row.payment_archive_url || undefined,
    payment_verified_at: row.payment_verified_at || undefined,
    payment_verified_by: row.payment_verified_by || undefined,
    locked_preview: row.locked_preview,
    certified_at: row.certified_at || undefined,
    created_at: row.created_at,
  };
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

export async function listApplications(opts?: StoreDbOpts) {
  const client = await db(opts);
  const { data, error } = await client
    .from("distinction_applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const images = await loadApplicationImages(
    client,
    rows.map((r) => r.id),
  );
  return rows.map((row) => mapApplication(row, images.get(row.id) ?? []));
}

export async function getApplication(id: string, opts?: StoreDbOpts) {
  const client = await db(opts);
  const { data, error } = await client
    .from("distinction_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const images = await loadApplicationImages(client, [data.id]);
  return mapApplication(data, images.get(data.id) ?? []);
}

/** Open application for the same pathway by user id and/or email (blocks duplicate apply). */
export async function findOpenApplicationForDistinction(
  input: {
    distinctionTypeId: string;
    userId?: string | null;
    email: string;
  },
  opts?: StoreDbOpts,
) {
  const client = await db(opts ?? { service: true });
  const email = input.email.trim().toLowerCase();

  if (input.userId) {
    const { data, error } = await client
      .from("distinction_applications")
      .select("*")
      .eq("distinction_type_id", input.distinctionTypeId)
      .eq("user_id", input.userId)
      .in("status", [...OPEN_APPLICATION_STATUSES])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (data) {
      const images = await loadApplicationImages(client, [data.id]);
      return mapApplication(data, images.get(data.id) ?? []);
    }
  }

  const { data, error } = await client
    .from("distinction_applications")
    .select("*")
    .eq("distinction_type_id", input.distinctionTypeId)
    .ilike("email", email)
    .in("status", [...OPEN_APPLICATION_STATUSES])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const images = await loadApplicationImages(client, [data.id]);
  return mapApplication(data, images.get(data.id) ?? []);
}

export async function saveApplication(
  input: Omit<
    DistinctionApplication,
    "id" | "created_at" | "status" | "payment_status" | "locked_preview"
  > &
    Partial<
      Pick<
        DistinctionApplication,
        | "status"
        | "payment_status"
        | "locked_preview"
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
    distinction_type_id: input.distinction_type_id,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    address: input.address ?? null,
    bio: input.bio ?? null,
    certificate_name: input.certificate_name ?? null,
    certificate_issuer: input.certificate_issuer ?? null,
    certificate_year: input.certificate_year ?? null,
    certificate_file_url: input.certificate_file_url ?? null,
    status: input.status ?? "applied",
    payment_status: input.payment_status ?? "pending",
    payment_slip_url: input.payment_slip_url ?? null,
    payment_archive_url: input.payment_archive_url ?? null,
    payment_verified_at: input.payment_verified_at ?? null,
    payment_verified_by: input.payment_verified_by ?? null,
    locked_preview: input.locked_preview ?? false,
  };
  const { data, error } = await client.from("distinction_applications").insert(row).select("*").single();
  if (error) throw new Error(error.message);
  await replaceApplicationImages(client, data.id, input.image_urls ?? []);
  return mapApplication(data, input.image_urls ?? []);
}

export async function updateApplication(
  id: string,
  patch: Partial<DistinctionApplication>,
  opts?: StoreDbOpts,
) {
  const client = await db(opts);
  const update: Database["public"]["Tables"]["distinction_applications"]["Update"] = {};
  if (patch.user_id !== undefined) update.user_id = patch.user_id ?? null;
  if (patch.member_id !== undefined) update.member_id = patch.member_id ?? null;
  if (patch.distinction_type_id !== undefined) update.distinction_type_id = patch.distinction_type_id;
  if (patch.full_name !== undefined) update.full_name = patch.full_name;
  if (patch.email !== undefined) update.email = patch.email;
  if (patch.phone !== undefined) update.phone = patch.phone;
  if (patch.address !== undefined) update.address = patch.address ?? null;
  if (patch.bio !== undefined) update.bio = patch.bio ?? null;
  if (patch.certificate_name !== undefined) update.certificate_name = patch.certificate_name ?? null;
  if (patch.certificate_issuer !== undefined) update.certificate_issuer = patch.certificate_issuer ?? null;
  if (patch.certificate_year !== undefined) update.certificate_year = patch.certificate_year ?? null;
  if (patch.certificate_file_url !== undefined) {
    update.certificate_file_url = patch.certificate_file_url ?? null;
  }
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.payment_status !== undefined) update.payment_status = patch.payment_status;
  if (patch.payment_slip_url !== undefined) {
    update.payment_slip_url = patch.payment_slip_url?.trim() ? patch.payment_slip_url : null;
  }
  if (patch.payment_archive_url !== undefined) {
    update.payment_archive_url = patch.payment_archive_url?.trim()
      ? patch.payment_archive_url
      : null;
  }
  if (patch.payment_verified_at !== undefined) {
    update.payment_verified_at = patch.payment_verified_at?.trim()
      ? patch.payment_verified_at
      : null;
  }
  if (patch.payment_verified_by !== undefined) {
    update.payment_verified_by = patch.payment_verified_by?.trim()
      ? patch.payment_verified_by
      : null;
  }
  if (patch.locked_preview !== undefined) update.locked_preview = patch.locked_preview;
  if (patch.certified_at !== undefined) update.certified_at = patch.certified_at ?? null;

  const { data, error } = await client
    .from("distinction_applications")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  if (patch.image_urls !== undefined) {
    await replaceApplicationImages(client, id, patch.image_urls);
  }
  const images = await loadApplicationImages(client, [id]);
  return mapApplication(data, images.get(id) ?? []);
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
