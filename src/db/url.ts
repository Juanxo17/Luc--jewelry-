/** Busca la conexión de Neon aunque Vercel le haya puesto un prefijo al nombre. */
export function findDatabaseUrl(env: Record<string, string | undefined> = process.env) {
  if (env.DATABASE_URL) return env.DATABASE_URL;
  if (env.POSTGRES_URL) return env.POSTGRES_URL;
  const key = Object.keys(env).find((k) => /_(DATABASE_URL|POSTGRES_URL)$/.test(k) && env[k]);
  return key ? env[key] : undefined;
}
