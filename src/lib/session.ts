import "server-only";
import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import { SESSION_COOKIE } from "./session-cookie";
export { SESSION_COOKIE };
const MAX_AGE = 60 * 60 * 24 * 30; // 30 días: ella no tiene que entrar a cada rato

// Si no hay SESSION_SECRET, se deriva de secretos que ya existen en Vercel.
// Cambiar la contraseña cierra las sesiones abiertas, que es lo esperado.
function key() {
  const explicit = process.env.SESSION_SECRET;
  if (explicit && explicit.length >= 32) return new TextEncoder().encode(explicit);
  const material = [process.env.ADMIN_PASSWORD_HASH, process.env.ADMIN_PASSWORD, process.env.BLOB_READ_WRITE_TOKEN, process.env.DATABASE_URL]
    .filter(Boolean)
    .join("|");
  if (!material) throw new Error("Falta configurar ADMIN_PASSWORD en Vercel.");
  return new Uint8Array(createHash("sha256").update("luce-session|" + material).digest());
}

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function verifyToken(token: string | undefined) {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}
