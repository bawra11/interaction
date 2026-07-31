#!/usr/bin/env node
/**
 * Creates (or resets) Selenium test users via Auth Admin REST API.
 * Requires NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local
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
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase env in .env.local");
  process.exit(1);
}

export const SELENIUM_USERS = {
  member: {
    email: "selenium.member@ivaf.test",
    password: "SeleniumTest1!",
    fullName: "Selenium Member",
    username: "selenium_member",
    role: "member",
  },
  admin: {
    email: "selenium.admin@ivaf.test",
    password: "SeleniumTest1!",
    fullName: "Selenium Admin",
    username: "selenium_admin",
    role: "admin",
  },
};

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

async function rest(path, { method = "GET", body, prefer } = {}) {
  const res = await fetch(`${url}${path}`, {
    method,
    headers: prefer ? { ...headers, Prefer: prefer } : headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`${method} ${path}: ${res.status} ${text}`);
  }
  return json;
}

async function findUserByEmail(email) {
  // Auth admin list is paginated; scan a few pages.
  for (let page = 1; page <= 5; page++) {
    const data = await rest(`/auth/v1/admin/users?page=${page}&per_page=200`);
    const users = data?.users ?? [];
    const hit = users.find((u) => (u.email || "").toLowerCase() === email.toLowerCase());
    if (hit) return hit;
    if (users.length < 200) break;
  }
  return null;
}

async function upsertUser(spec) {
  const existing = await findUserByEmail(spec.email);
  let userId;
  if (existing) {
    const updated = await rest(`/auth/v1/admin/users/${existing.id}`, {
      method: "PUT",
      body: {
        password: spec.password,
        email_confirm: true,
        user_metadata: { full_name: spec.fullName },
      },
    });
    userId = updated.id || existing.id;
  } else {
    const created = await rest(`/auth/v1/admin/users`, {
      method: "POST",
      body: {
        email: spec.email,
        password: spec.password,
        email_confirm: true,
        user_metadata: { full_name: spec.fullName },
      },
    });
    userId = created.id;
  }

  await rest(`/rest/v1/profiles?on_conflict=id`, {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      id: userId,
      email: spec.email,
      full_name: spec.fullName,
      role: spec.role,
    },
  });

  const memberId = `cm-selenium-${spec.role}`;
  await rest(`/rest/v1/community_members?on_conflict=id`, {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      id: memberId,
      username: spec.username,
      kind: "member",
      full_name: spec.fullName,
      bio: "Selenium test account",
      active: true,
      sort_order: 0,
      user_id: userId,
      updated_at: new Date().toISOString(),
    },
  });

  return { userId, memberId, ...spec };
}

async function main() {
  const member = await upsertUser(SELENIUM_USERS.member);
  const admin = await upsertUser(SELENIUM_USERS.admin);
  console.log(
    JSON.stringify(
      {
        member: { email: member.email, memberId: member.memberId, username: member.username },
        admin: { email: admin.email, memberId: admin.memberId, username: admin.username },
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
