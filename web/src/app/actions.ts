"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ensureSchema, sql } from "@/lib/db";
import { collectDigest } from "@/lib/digest";
import { ASSET_CLASSES, GOAL_KINDS, computeGoal, type GoalKind } from "@/lib/engine";
import { recordSnapshot, requireUserId } from "@/lib/user";

const text = (f: FormData, k: string, max = 80) => String(f.get(k) ?? "").trim().slice(0, max);
function money(f: FormData, k: string, { min = 0, max = 1e12, required = true } = {}): number {
  const raw = String(f.get(k) ?? "").replace(/[,₹\s]/g, "");
  if (raw === "" && !required) return 0;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid value for ${k}`);
  return n;
}

export async function saveOnboarding(f: FormData) {
  const userId = await requireUserId();
  await ensureSchema();
  if (f.get("consent") !== "on") throw new Error("Consent is required");
  const spend = money(f, "monthly_spend", { min: 1 });
  const investable = money(f, "investable", { min: 0 });
  const city = text(f, "city", 60) || null;
  await sql`INSERT INTO profiles (user_id, consent_at, monthly_spend, investable, city)
    VALUES (${userId}, now(), ${spend}, ${investable}, ${city})
    ON CONFLICT (user_id) DO UPDATE SET consent_at = COALESCE(profiles.consent_at, now()),
      monthly_spend = ${spend}, investable = ${investable}, city = ${city}`;
  revalidatePath("/", "layout");
  redirect("/holdings");
}

export async function addHolding(f: FormData) {
  const userId = await requireUserId();
  await ensureSchema();
  const name = text(f, "name");
  const cls = text(f, "asset_class");
  const tag = text(f, "tag");
  if (!name || !ASSET_CLASSES.some((c) => c.value === cls) || !["Statement", "Estimated", "User-entered"].includes(tag)) throw new Error("Invalid holding");
  const value = money(f, "value", { min: 0 });
  const asOf = text(f, "as_of", 10) || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) throw new Error("Invalid date");
  const goalId = Number(f.get("goal_id")) || null;
  await sql`INSERT INTO holdings (user_id, name, asset_class, value, tag, as_of, goal_id)
    VALUES (${userId}, ${name}, ${cls}, ${value}, ${tag}, ${asOf}, ${goalId})`;
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
}

export type SaveState = { ok: boolean; message: string } | null;
export async function updateHoldingValue(_prev: SaveState, f: FormData): Promise<SaveState> {
  const userId = await requireUserId();
  const id = Number(f.get("id"));
  let value: number;
  try { value = money(f, "value", { min: 0 }); } catch { return { ok: false, message: "Enter a number, for example 250000." }; }
  const rows = await sql`UPDATE holdings SET value = ${value}, as_of = current_date WHERE id = ${id} AND user_id = ${userId} RETURNING id`;
  if (!rows.length) return { ok: false, message: "Could not find this holding. Refresh the page." };
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
  return { ok: true, message: `Saved ₹${Math.round(value).toLocaleString("en-IN")}` };
}

export async function updateHolding(_prev: SaveState, f: FormData): Promise<SaveState> {
  const userId = await requireUserId();
  const id = Number(f.get("id"));
  const name = text(f, "name");
  const cls = text(f, "asset_class");
  const tag = text(f, "tag");
  const asOf = text(f, "as_of", 10);
  if (!name) return { ok: false, message: "Name is required." };
  if (!ASSET_CLASSES.some((c) => c.value === cls)) return { ok: false, message: "Pick a valid type." };
  if (!["Statement", "Estimated", "User-entered"].includes(tag)) return { ok: false, message: "Pick a valid source." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) return { ok: false, message: "Enter a valid date." };
  let value: number;
  try { value = money(f, "value", { min: 0 }); } catch { return { ok: false, message: "Enter a number for the value." }; }
  const goalId = Number(f.get("goal_id")) || null;
  const rows = await sql`UPDATE holdings SET name = ${name}, asset_class = ${cls}, value = ${value}, tag = ${tag}, as_of = ${asOf}, goal_id = ${goalId}
    WHERE id = ${id} AND user_id = ${userId} RETURNING id`;
  if (!rows.length) return { ok: false, message: "Could not find this holding. Refresh the page." };
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved" };
}

export async function deleteHolding(f: FormData) {
  const userId = await requireUserId();
  await sql`DELETE FROM holdings WHERE id = ${Number(f.get("id"))} AND user_id = ${userId}`;
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
}

export async function addLiability(f: FormData) {
  const userId = await requireUserId();
  await ensureSchema();
  const name = text(f, "name");
  if (!name) throw new Error("Name required");
  await sql`INSERT INTO liabilities (user_id, name, outstanding) VALUES (${userId}, ${name}, ${money(f, "outstanding", { min: 0 })})`;
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
}

export async function deleteLiability(f: FormData) {
  const userId = await requireUserId();
  await sql`DELETE FROM liabilities WHERE id = ${Number(f.get("id"))} AND user_id = ${userId}`;
  await recordSnapshot(userId);
  revalidatePath("/", "layout");
}

export async function addGoal(f: FormData) {
  const userId = await requireUserId();
  await ensureSchema();
  const kind = text(f, "kind") as GoalKind;
  const def = GOAL_KINDS.find((k) => k.kind === kind);
  if (!def) throw new Error("Unknown goal type");
  const years = money(f, "years", { min: 0.5, max: 50 });
  const params: Record<string, number> = {};
  for (const fld of def.fields) params[fld.key] = money(f, `p_${fld.key}`, { min: 0, required: !fld.optional });
  computeGoal(kind, years, params); // throws on impossible input
  const label = text(f, "label", 60) || def.label;
  await sql`INSERT INTO goals (user_id, kind, label, years, params, current_amount, monthly_invested)
    VALUES (${userId}, ${kind}, ${label}, ${years}, ${JSON.stringify(params)}, ${money(f, "current_amount", { required: false })}, ${money(f, "monthly_invested", { required: false })})`;
  revalidatePath("/", "layout");
}

export async function updateGoalProgress(f: FormData) {
  const userId = await requireUserId();
  await sql`UPDATE goals SET current_amount = ${money(f, "current_amount", { required: false })}, monthly_invested = ${money(f, "monthly_invested", { required: false })}
    WHERE id = ${Number(f.get("id"))} AND user_id = ${userId}`;
  revalidatePath("/", "layout");
}

export async function deleteGoal(f: FormData) {
  const userId = await requireUserId();
  const id = Number(f.get("id"));
  await sql`UPDATE holdings SET goal_id = NULL WHERE goal_id = ${id} AND user_id = ${userId}`;
  await sql`DELETE FROM goals WHERE id = ${id} AND user_id = ${userId}`;
  revalidatePath("/", "layout");
}

export async function deleteMyData() {
  const userId = await requireUserId();
  for (const t of ["holdings", "liabilities", "goals", "nw_snapshots", "profiles"]) {
    await sql.query(`DELETE FROM ${t} WHERE user_id = $1`, [userId]);
  }
  revalidatePath("/", "layout");
  redirect("/onboarding");
}

const COOLDOWN_MS = 60_000;
export type RefreshResult = { ok: boolean; message: string };
export async function refreshDigest(): Promise<RefreshResult> {
  await requireUserId();
  await ensureSchema();
  const row = (await sql`SELECT fetched_at FROM digest_cache WHERE id = 1`)[0];
  if (row && Date.now() - new Date(row.fetched_at).getTime() < COOLDOWN_MS) {
    return { ok: true, message: "Already refreshed a moment ago. Try again in a minute." };
  }
  const { items, sources } = await collectDigest();
  await sql`INSERT INTO digest_cache (id, fetched_at, items, sources) VALUES (1, now(), ${JSON.stringify(items)}, ${JSON.stringify(sources)})
    ON CONFLICT (id) DO UPDATE SET fetched_at = now(), items = EXCLUDED.items, sources = EXCLUDED.sources`;
  revalidatePath("/digest");
  const down = sources.filter((s) => !s.ok).length;
  return { ok: true, message: down ? `Refreshed. ${down} source${down > 1 ? "s were" : " was"} unavailable.` : "Refreshed." };
}
