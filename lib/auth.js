import { cookies } from "next/headers";
import crypto from "node:crypto";
import { hasSession } from "./db";

export const SESSION_COOKIE = "soh_admin_session";
const SECRET = process.env.ADMIN_SESSION_SECRET || "soh-soh-love-admin-secret-2026";

function sign(value) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export function createSignedSessionToken() {
  const ts = Date.now().toString();
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `${ts}.${nonce}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySignedSessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [ts, nonce, sig] = parts;
  const payload = `${ts}.${nonce}`;
  const expected = sign(payload);
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  } catch {
    return false;
  }
  const age = Date.now() - Number(ts);
  return age >= 0 && age < 1000 * 60 * 60 * 24 * 7; // 7 days
}

export async function isAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  if (verifySignedSessionToken(token)) return true;
  try {
    return await hasSession(token);
  } catch {
    return false;
  }
}

export async function getSessionToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value || null;
}
