import { ensureSchema, sql, dbConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Public liveness check. Reports only booleans, never connection details. */
export async function GET() {
  const clerk = Boolean(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  try {
    await ensureSchema();
    const ok = (await sql`SELECT 1 AS ok`)[0]?.ok === 1;
    return Response.json({ db: ok, dbConfigured, clerk });
  } catch {
    return Response.json({ db: false, dbConfigured, clerk }, { status: 503 });
  }
}
