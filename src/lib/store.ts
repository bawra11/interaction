import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { DistinctionApplication, Registration } from "@/lib/types";
import { DEMO_VERIFIED_APPLICATIONS } from "@/lib/data/seed";

const DATA_DIR = path.join(process.cwd(), ".data");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  await ensureDir();
  const full = path.join(DATA_DIR, file);
  try {
    const raw = await fs.readFile(full, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(file: string, data: T) {
  await ensureDir();
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf8");
}

export async function listApplications() {
  const apps = await readJson<DistinctionApplication[]>("applications.json", []);
  const merged = [...DEMO_VERIFIED_APPLICATIONS];
  for (const app of apps) {
    if (!merged.find((m) => m.id === app.id)) merged.push(app);
  }
  return merged;
}

export async function getApplication(id: string) {
  const apps = await listApplications();
  return apps.find((a) => a.id === id) ?? null;
}

export async function saveApplication(
  input: Omit<DistinctionApplication, "id" | "created_at" | "status" | "payment_status" | "locked_preview"> &
    Partial<Pick<DistinctionApplication, "status" | "payment_status" | "locked_preview" | "stripe_session_id">>
) {
  const apps = await readJson<DistinctionApplication[]>("applications.json", []);
  const app: DistinctionApplication = {
    id: randomUUID(),
    created_at: new Date().toISOString(),
    status: input.status ?? "submitted",
    payment_status: input.payment_status ?? "pending",
    locked_preview: input.locked_preview ?? false,
    ...input,
  };
  apps.push(app);
  await writeJson("applications.json", apps);
  return app;
}

export async function updateApplication(id: string, patch: Partial<DistinctionApplication>) {
  const apps = await readJson<DistinctionApplication[]>("applications.json", []);
  const idx = apps.findIndex((a) => a.id === id);
  if (idx === -1) {
    // maybe demo verified — clone into writable store
    const demo = DEMO_VERIFIED_APPLICATIONS.find((a) => a.id === id);
    if (!demo) return null;
    const updated = { ...demo, ...patch };
    apps.push(updated);
    await writeJson("applications.json", apps);
    return updated;
  }
  apps[idx] = { ...apps[idx], ...patch };
  await writeJson("applications.json", apps);
  return apps[idx];
}

export async function listRegistrations() {
  return readJson<Registration[]>("registrations.json", []);
}

export async function saveRegistration(
  input: Omit<Registration, "id" | "created_at" | "status" | "payment_status"> &
    Partial<Pick<Registration, "status" | "payment_status" | "razorpay_order_id" | "razorpay_payment_id">>
) {
  const regs = await readJson<Registration[]>("registrations.json", []);
  const reg: Registration = {
    id: randomUUID(),
    created_at: new Date().toISOString(),
    status: input.status ?? "pending",
    payment_status: input.payment_status ?? "pending",
    ...input,
  };
  regs.push(reg);
  await writeJson("registrations.json", regs);
  return reg;
}

export async function updateRegistration(id: string, patch: Partial<Registration>) {
  const regs = await readJson<Registration[]>("registrations.json", []);
  const idx = regs.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  regs[idx] = { ...regs[idx], ...patch };
  await writeJson("registrations.json", regs);
  return regs[idx];
}

export async function getRegistration(id: string) {
  const regs = await listRegistrations();
  return regs.find((r) => r.id === id) ?? null;
}
