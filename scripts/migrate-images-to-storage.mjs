#!/usr/bin/env node
/**
 * Upload local public/images (or --src) into Supabase Storage `gallery/legacy/`,
 * then rewrite DB columns that still use `/images/...` paths.
 *
 * Requires .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage: npm run migrate:images
 *        npm run migrate:images -- --src /path/to/images --dry-run
 */
import { createHash } from "crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import { basename, extname, resolve } from "path";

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

loadEnv();

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const srcIdx = args.indexOf("--src");
const srcDir = resolve(
  srcIdx >= 0 && args[srcIdx + 1]
    ? args[srcIdx + 1]
    : resolve(process.cwd(), "public/images"),
);

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
if (!existsSync(srcDir)) {
  console.error(`Image source not found: ${srcDir}`);
  process.exit(1);
}

const BUCKET = "gallery";
const PREFIX = "legacy";

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/** Stable Storage object key for a local filename. */
export function legacyStoragePath(filename) {
  const safe = basename(filename)
    .normalize("NFKC")
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${PREFIX}/${safe}`;
}

function publicUrl(storagePath) {
  return `${url}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

function localPathFromUrl(value) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/images/")) return null;
  return decodeURIComponent(value.slice("/images/".length));
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
};

async function restGet(path) {
  const res = await fetch(`${url}/rest/v1/${path}`, { headers });
  if (!res.ok) throw new Error(`GET ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

async function restPatch(table, filter, body) {
  if (dryRun) return;
  const res = await fetch(`${url}/rest/v1/${table}?${filter}`, {
    method: "PATCH",
    headers: {
      ...headers,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`PATCH ${table}?${filter}: ${res.status} ${await res.text()}`);
  }
}

async function uploadFile(localFile, storagePath, mime) {
  if (dryRun) return { uploaded: false };
  const bytes = readFileSync(localFile);
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${storagePath}`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": mime,
      "x-upsert": "true",
    },
    body: bytes,
  });
  if (!res.ok) {
    throw new Error(`upload ${storagePath}: ${res.status} ${await res.text()}`);
  }
  return { uploaded: true, bytes: bytes.length, sha: createHash("sha1").update(bytes).digest("hex").slice(0, 8) };
}

const files = readdirSync(srcDir)
  .filter((name) => {
    const full = resolve(srcDir, name);
    return statSync(full).isFile() && MIME[extname(name).toLowerCase()];
  })
  .sort();

/** Map original local path `/images/Name.jpg` → Storage public URL */
const pathMap = new Map();

console.log(`Source: ${srcDir} (${files.length} images)`);
console.log(`Target: ${url}/storage/v1/object/public/${BUCKET}/${PREFIX}/`);
if (dryRun) console.log("DRY RUN — no uploads or DB writes\n");

for (const name of files) {
  const localFile = resolve(srcDir, name);
  const storagePath = legacyStoragePath(name);
  const mime = MIME[extname(name).toLowerCase()];
  const remote = publicUrl(storagePath);
  pathMap.set(`/images/${name}`, remote);
  const result = await uploadFile(localFile, storagePath, mime);
  console.log(
    `${result.uploaded ? "↑" : "·"} ${name} → ${storagePath}${result.sha ? ` (${result.sha})` : ""}`,
  );
}

const targets = [
  { table: "gallery_items", column: "image_url", select: "id,image_url" },
  { table: "community_members", column: "avatar_url", select: "id,avatar_url" },
  { table: "programs", column: "image_url", select: "id,image_url" },
  { table: "distinction_types", column: "badge_url", select: "id,badge_url" },
  { table: "distinction_types", column: "certificate_url", select: "id,certificate_url" },
  { table: "application_images", column: "image_url", select: "id,image_url" },
  { table: "profiles", column: "avatar_url", select: "id,avatar_url" },
  { table: "member_media_assets", column: "public_url", select: "id,public_url" },
  {
    table: "distinction_applications",
    column: "certificate_file_url",
    select: "id,certificate_file_url",
  },
];

let updated = 0;
let missing = 0;
const missingPaths = new Set();

for (const { table, column, select } of targets) {
  const rows = await restGet(`${table}?select=${select}`);
  if (!Array.isArray(rows)) {
    console.warn(`skip ${table}:`, rows);
    continue;
  }
  for (const row of rows) {
    const current = row[column];
    const filename = localPathFromUrl(current);
    if (!filename) continue;
    const next = pathMap.get(`/images/${filename}`) || pathMap.get(current);
    if (!next) {
      missing += 1;
      missingPaths.add(current);
      console.warn(`! missing file for ${table}.${column} ${row.id}: ${current}`);
      continue;
    }
    if (current === next) continue;
    await restPatch(table, `id=eq.${encodeURIComponent(row.id)}`, { [column]: next });
    updated += 1;
    console.log(`✓ ${table}.${column} ${row.id}`);
  }
}

console.log("\nDone.");
console.log(`  files uploaded: ${files.length}`);
console.log(`  row fields updated: ${updated}`);
console.log(`  missing local files: ${missing}`);
if (missingPaths.size) {
  console.log([...missingPaths].sort().join("\n"));
  process.exitCode = 1;
}
