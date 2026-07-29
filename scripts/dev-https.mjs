#!/usr/bin/env node
/**
 * HTTPS dev server on all interfaces for LAN testing.
 * Ensures port 3000 is free (kills stale HTTP/HTTPS dev servers first).
 */
import { execSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { networkInterfaces } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const certDir = path.join(root, "certificates");
const key = path.join(certDir, "localhost-key.pem");
const cert = path.join(certDir, "localhost.pem");

function lanIp() {
  for (const iface of Object.values(networkInterfaces())) {
    if (!iface) continue;
    for (const addr of iface) {
      if (addr.family === "IPv4" && !addr.internal) return addr.address;
    }
  }
  return "";
}

function freePort(port) {
  try {
    const pids = execSync(`lsof -tiTCP:${port} -sTCP:LISTEN`, { encoding: "utf8" })
      .trim()
      .split("\n")
      .filter(Boolean);
    for (const pid of pids) {
      try {
        process.kill(Number(pid), "SIGTERM");
      } catch {
        /* already gone */
      }
    }
    if (pids.length) {
      execSync("sleep 1");
    }
  } catch {
    /* nothing listening */
  }
}

if (!existsSync(key) || !existsSync(cert)) {
  console.error("Missing certificates/localhost.pem — run from repo root after generating certs.");
  process.exit(1);
}

freePort(3000);

const ip = lanIp();
if (ip) {
  process.env.LAN_IP = ip;
  console.log(`LAN: https://${ip}:3000`);
}
console.log("Local: https://localhost:3000");

const child = spawn(
  "npx",
  [
    "next",
    "dev",
    "--turbopack",
    "--experimental-https",
    "--experimental-https-key",
    key,
    "--experimental-https-cert",
    cert,
    "-H",
    "0.0.0.0",
    "-p",
    "3000",
  ],
  { cwd: root, stdio: "inherit", env: process.env },
);

child.on("exit", (code) => process.exit(code ?? 1));
