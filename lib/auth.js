import { cookies } from "next/headers";
import { hasSession } from "./db";

export const SESSION_COOKIE = "soh_admin_session";

export async function isAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return hasSession(token);
}

export async function getSessionToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value || null;
}
