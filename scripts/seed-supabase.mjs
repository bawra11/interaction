#!/usr/bin/env node
/**
 * Idempotent seed: upserts CMS content from .data/*.json (or seed fallbacks) into Supabase.
 *
 * Requires in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage: npm run seed:supabase
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    const val = m[2].trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function readJson(path, fallback) {
  const full = resolve(process.cwd(), path);
  if (!existsSync(full)) return fallback;
  return JSON.parse(readFileSync(full, "utf8"));
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

/** PostgREST upsert - avoids supabase-js realtime dependency on Node < 22. */
async function upsert(table, rows, onConflict = "id") {
  if (!rows.length) return;
  const res = await fetch(
    `${url}/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`,
    {
      method: "POST",
      headers: {
        ...headers,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    },
  );
  if (!res.ok) {
    throw new Error(`${table}: ${res.status} ${await res.text()}`);
  }
}

async function insert(table, rows) {
  if (!rows.length) return;
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      ...headers,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    throw new Error(`${table}: ${res.status} ${await res.text()}`);
  }
}

async function deleteIn(table, column, values) {
  if (!values.length) return;
  const list = values.map((v) => `"${v}"`).join(",");
  const res = await fetch(
    `${url}/rest/v1/${table}?${encodeURIComponent(column)}=in.(${list})`,
    { method: "DELETE", headers },
  );
  if (!res.ok) {
    throw new Error(`delete ${table}: ${res.status} ${await res.text()}`);
  }
}

const site = readJson(".data/content-site.json", {
  name: "Indian Visual Arts Foundation",
  shortName: "IVAF",
  email: "team@ivaf.in",
  phone: "+91 98300 23603",
  address:
    "17, Sardar Shankar Rd, Lake Market,\nKalighat, Kolkata,\nWest Bengal 700026",
  instagram: "https://www.instagram.com/ivaf.in/",
  facebook: "https://www.facebook.com/ivaf2013",
});

const members = readJson(".data/content-members.json", []);
const gallery = readJson(".data/content-gallery.json", []);
const programs = readJson(".data/content-programs.json", []);
const distinctionTypes = readJson(".data/content-distinction-types.json", []);
const faqs = readJson(".data/content-faqs.json", []);
const about = readJson(".data/content-about.json", []);

function normalizeUsername(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 30);
}

/** Usernames are the public profile key, so every member needs one. */
function memberUsername(m) {
  for (const candidate of [m.username, m.slug, m.full_name, m.id]) {
    const normalized = normalizeUsername(candidate);
    if (normalized.length >= 3) return normalized;
  }
  throw new Error(`Cannot derive username for member ${m.id}`);
}

function normalizeKind(kind) {
  if (kind === "visiting" || kind === "honorary") return kind === "honorary" ? "distinguished" : "member";
  return kind;
}

const AWARD_IDS = {
  AIVF: "dt-aivf",
  FIVF: "dt-fivf",
  MIVF: "dt-mivf",
  "Hon.IVAF": "dt-hon-ivaf",
  AFIAP: "dt-aivf",
  EFIAP: "dt-fivf",
  "IVAF Artist": "dt-mivf",
};

async function main() {
  await upsert("site_settings", [
    {
      id: "main",
      name: site.name,
      short_name: site.shortName ?? site.short_name,
      email: site.email,
      phone: site.phone,
      address: site.address,
      instagram: site.instagram,
      facebook: site.facebook,
      updated_at: new Date().toISOString(),
    },
  ]);

  await upsert(
    "faqs",
    faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      sort_order: f.sort_order ?? 0,
    })),
  );

  await upsert(
    "about_items",
    about.map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      sort_order: a.sort_order ?? 0,
    })),
  );

  await upsert(
    "distinction_types",
    distinctionTypes.map((d) => ({
      id: d.id,
      name: d.name,
      slug: d.slug,
      description: d.description ?? "",
      fee_usd: d.fee_usd ?? 0,
      reapply_fee_usd: d.reapply_fee_usd ?? 0,
      format: d.format ?? "",
      certificate_url: d.certificate_url ?? "",
      badge_url: d.badge_url ?? "",
      criteria: d.criteria ?? [],
      rewards: d.rewards ?? [],
      active: d.active ?? true,
      sort_order: d.sort_order ?? 0,
    })),
  );

  await upsert(
    "community_members",
    members.map((m) => ({
      id: m.id,
      username: memberUsername(m),
      kind: normalizeKind(m.kind),
      full_name: m.full_name,
      bio: m.bio ?? "",
      avatar_url: m.avatar_url ?? null,
      location: m.location ?? null,
      active: m.active ?? true,
      sort_order: m.sort_order ?? 0,
      updated_at: new Date().toISOString(),
    })),
  );

  const memberIds = members.map((m) => m.id);
  await deleteIn("member_distinctions", "member_id", memberIds);
  await deleteIn("member_testimonials", "member_id", memberIds);

  const distinctionRows = [];
  const testimonialRows = [];
  for (const m of members) {
    const typeIds =
      m.distinction_type_ids?.length
        ? m.distinction_type_ids
        : (m.distinctions ?? [])
            .map((label) => AWARD_IDS[String(label).trim()])
            .filter(Boolean);
    for (const [index, typeId] of [...new Set(typeIds)].entries()) {
      const pretty =
        { "dt-aivf": "AIVF", "dt-fivf": "FIVF", "dt-mivf": "MIVF", "dt-hon-ivaf": "Hon.IVAF" }[
          typeId
        ] || typeId;
      distinctionRows.push({
        id: `md-${m.id}-${typeId}`,
        member_id: m.id,
        distinction_type_id: typeId,
        label: pretty,
        sort_order: index,
        awarded_at: new Date().toISOString(),
      });
    }
    for (const [index, t] of (m.testimonials ?? []).entries()) {
      if (!t?.from_member_id || !String(t.quote ?? "").trim()) continue;
      testimonialRows.push({
        id: t.id || `mt-${m.id}-${index}`,
        member_id: m.id,
        from_member_id: t.from_member_id,
        quote: String(t.quote).trim(),
        sort_order: index,
      });
    }
  }
  await upsert("member_distinctions", distinctionRows);
  await upsert("member_testimonials", testimonialRows);

  await upsert(
    "programs",
    programs.map((p) => ({
      id: p.id,
      kind: p.kind,
      event_category: p.kind === "event" ? p.event_category ?? "other" : null,
      title: p.title,
      slug: p.slug,
      description: p.description ?? "",
      image_url: p.image_url ?? "",
      level: p.level ?? null,
      location: p.location ?? null,
      starts_at: p.starts_at ?? null,
      ends_at: p.ends_at ?? null,
      price_inr: p.price_inr ?? 0,
      features: p.features ?? [],
      active: p.active ?? true,
      sort_order: p.sort_order ?? 0,
    })),
  );

  await upsert(
    "gallery_items",
    gallery.map((g) => {
      const section = g.section;
      let placements = Array.isArray(g.placements) ? g.placements : null;
      if (!placements) {
        const published = g.published ?? true;
        if (!published) placements = [];
        else if (section === "behind_the_scenes") placements = ["behind_the_scenes", "hero"];
        else if (section === "hero") placements = ["hero"];
        else placements = ["profile", "gallery", "hero"];
      }
      return {
        id: g.id,
        section,
        title: g.title,
        author: g.author ?? "",
        image_url: g.image_url,
        type: g.type ?? "wide",
        placements,
        published: placements.length > 0,
        sort_order: g.sort_order ?? 0,
        caption: g.caption ?? null,
        member_id: g.member_id ?? null,
      };
    }),
  );

  const votes = [];
  for (const g of gallery) {
    for (const v of g.votes ?? []) {
      votes.push({
        photo_id: g.id,
        member_id: v.member_id,
        value: v.value,
        created_at: v.created_at ?? new Date().toISOString(),
      });
    }
  }
  await upsert("gallery_votes", votes, "photo_id,member_id");

  const certifiedApps = [
    {
      id: "11111111-1111-1111-1111-111111111101",
      distinction_type_id: "dt-mivf",
      full_name: "Sunita Aich",
      email: "sunita@example.com",
      phone: "+91 90000 00001",
      bio: "Documentary photographer exploring resilience across rural Bengal.",
      certified_at: "2026-03-01T10:00:00Z",
      created_at: "2026-02-10T10:00:00Z",
    },
    {
      id: "11111111-1111-1111-1111-111111111102",
      distinction_type_id: "dt-aivf",
      full_name: "Abhirup Bose",
      email: "abhirup@example.com",
      phone: "+91 90000 00002",
      bio: "Travel and landscape photographer known for Himalayan series.",
      certified_at: "2026-04-12T10:00:00Z",
      created_at: "2026-03-20T10:00:00Z",
    },
    {
      id: "11111111-1111-1111-1111-111111111103",
      distinction_type_id: "dt-fivf",
      full_name: "Dipak Ray",
      email: "dipak@example.com",
      phone: "+91 90000 00003",
      bio: "Street and documentary practitioner with a focus on tradition and modernity.",
      certified_at: "2026-05-01T10:00:00Z",
      created_at: "2026-04-01T10:00:00Z",
    },
  ];

  const byName = Object.fromEntries(members.map((m) => [m.full_name.toLowerCase(), m]));
  const applicationRows = certifiedApps.map((a) => {
    const member = byName[a.full_name.toLowerCase()];
    return {
      ...a,
      member_id: member?.id ?? null,
      status: "certified",
      payment_status: "paid",
      locked_preview: false,
    };
  });
  await upsert("distinction_applications", applicationRows);

  const applicationIds = applicationRows.map((a) => a.id);
  await deleteIn("application_images", "application_id", applicationIds);

  const applicationImages = [];
  for (const a of certifiedApps) {
    const member = byName[a.full_name.toLowerCase()];
    const image_urls = [];
    if (member?.avatar_url) image_urls.push(member.avatar_url);
    for (const g of gallery) {
      if (g.author === a.full_name && g.image_url && !image_urls.includes(g.image_url)) {
        image_urls.push(g.image_url);
      }
      if (image_urls.length >= 3) break;
    }
    if (!image_urls.length) {
      const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
      image_urls.push(`${base}/storage/v1/object/public/gallery/legacy/award.png`);
    }
    for (const [index, image_url] of image_urls.entries()) {
      applicationImages.push({
        application_id: a.id,
        image_url,
        sort_order: index,
      });
    }
  }
  await insert("application_images", applicationImages);

  console.log(
    JSON.stringify(
      {
        site: 1,
        faqs: faqs.length,
        about: about.length,
        distinction_types: distinctionTypes.length,
        members: members.length,
        member_distinctions: distinctionRows.length,
        member_testimonials: testimonialRows.length,
        programs: programs.length,
        gallery: gallery.length,
        votes: votes.length,
        applications: certifiedApps.length,
        application_images: applicationImages.length,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
