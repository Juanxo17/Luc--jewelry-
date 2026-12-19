import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Formato "salt:hash" en hex: sin caracteres especiales, se pega tal cual en Vercel.
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(password, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Revisa la contraseña contra ADMIN_PASSWORD_HASH o, si no existe, ADMIN_PASSWORD. */
export function checkAdminPassword(password: string): "ok" | "wrong" | "missing" {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) return verifyPassword(password, hash) ? "ok" : "wrong";
  const plain = process.env.ADMIN_PASSWORD;
  if (!plain) return "missing";
  const a = Buffer.from(password);
  const b = Buffer.from(plain);
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "wrong";
}
