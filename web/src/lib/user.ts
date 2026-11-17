import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ensureSchema, sql } from "./db";
import { computeGoal, goalStatus, netWorth, pctFunded, type GoalKind, type Params, type Status } from "./engine";

export type Profile = { user_id: string; consent_at: string | null; monthly_spend: number | null; investable: number | null; city: string | null };
export type Holding = { id: number; name: string; asset_class: string; value: number; tag: string; as_of: string; goal_id: number | null };
export type Liability = { id: number; name: string; outstanding: number };
export type GoalRow = { id: number; kind: GoalKind; label: string; years: number; params: Params; current_amount: number; monthly_invested: number };

export async function requireUserId() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return userId;
}

const num = (v: unknown) => Number(v);
export async function loadAll(userId: string) {
  await ensureSchema();
  const [p, h, l, g, s] = await Promise.all([
    sql`SELECT * FROM profiles WHERE user_id = ${userId}`,
    sql`SELECT *, as_of::text AS as_of_text FROM holdings WHERE user_id = ${userId} ORDER BY value DESC`,
    sql`SELECT * FROM liabilities WHERE user_id = ${userId} ORDER BY outstanding DESC`,
    sql`SELECT * FROM goals WHERE user_id = ${userId} ORDER BY years ASC, id ASC`,
    sql`SELECT day::text AS day, reported, conservative FROM nw_snapshots WHERE user_id = ${userId} ORDER BY day ASC LIMIT 400`,
  ]);
  const profile: Profile | null = p[0] ? { user_id: userId, consent_at: p[0].consent_at ? String(p[0].consent_at) : null,
    monthly_spend: p[0].monthly_spend == null ? null : num(p[0].monthly_spend), investable: p[0].investable == null ? null : num(p[0].investable), city: p[0].city } : null;
  const holdings: Holding[] = h.map((r) => ({ id: r.id, name: r.name, asset_class: r.asset_class, value: num(r.value), tag: r.tag, as_of: String(r.as_of_text).slice(0, 10), goal_id: r.goal_id }));
  const liabilities: Liability[] = l.map((r) => ({ id: r.id, name: r.name, outstanding: num(r.outstanding) }));
  const goals: GoalRow[] = g.map((r) => ({ id: r.id, kind: r.kind, label: r.label, years: num(r.years), params: r.params, current_amount: num(r.current_amount), monthly_invested: num(r.monthly_invested) }));
  const history = s.map((r) => ({ day: String(r.day), reported: num(r.reported), conservative: num(r.conservative) }));
  return { profile, holdings, liabilities, goals, history };
}

export type GoalView = GoalRow & { future: number; monthly: number; inflation: number; ret: number; scenarios: { conservative: number; base: number; optimistic: number }; pct: number; status: Status; gap: number };

export function viewGoals(goals: GoalRow[]): GoalView[] {
  return goals.map((g) => {
    const r = computeGoal(g.kind, g.years, g.params);
    const pct = pctFunded(g.current_amount, r.future, r.ret, g.years);
    return { ...g, future: r.future, monthly: r.monthly, inflation: r.inflation, ret: r.ret, scenarios: r.scenarios, pct,
      status: goalStatus(r.monthly, g.monthly_invested, pct), gap: Math.max(0, r.monthly - g.monthly_invested) };
  });
}

export async function recordSnapshot(userId: string) {
  const { holdings, liabilities } = await loadAll(userId);
  const nw = netWorth(holdings, liabilities);
  await sql`INSERT INTO nw_snapshots (user_id, day, reported, conservative) VALUES (${userId}, current_date, ${nw.reported}, ${nw.conservative})
    ON CONFLICT (user_id, day) DO UPDATE SET reported = EXCLUDED.reported, conservative = EXCLUDED.conservative`;
}

/** Rule-based, computed "one thing to do": idle cash above a 6-month buffer into the nearest goal that is behind. */
export function oneThing(profile: Profile | null, holdings: Holding[], goals: GoalView[]): { headline: string; reason: string } | null {
  const spend = profile?.monthly_spend ?? 0;
  const cash = holdings.filter((h) => h.asset_class === "cash").reduce((s, h) => s + h.value, 0);
  const behind = goals.filter((g) => g.status === "Stretch" || g.status === "Not feasible").sort((a, b) => a.years - b.years);
  const idle = spend > 0 ? cash - spend * 6 : 0;
  if (behind.length && idle >= 10_000) {
    const target = behind[0];
    const amt = Math.max(5_000, Math.floor(Math.min(idle, target.gap * 6) / 5_000) * 5_000);
    return { headline: `Move ₹${amt.toLocaleString("en-IN")} of idle cash into your ${target.label.toLowerCase()} goal.`,
      reason: `Cash is ₹${Math.round(cash).toLocaleString("en-IN")}, above a six-month buffer of ₹${Math.round(spend * 6).toLocaleString("en-IN")}. ${target.label} is about ₹${Math.round(target.gap).toLocaleString("en-IN")} a month behind.` };
  }
  if (behind.length) {
    const t = [...behind].sort((a, b) => b.gap - a.gap)[0];
    return { headline: `${t.label} is the goal furthest behind.`,
      reason: `It needs about ₹${Math.round(t.monthly).toLocaleString("en-IN")} a month and you put in ₹${Math.round(t.monthly_invested).toLocaleString("en-IN")}. Open Targets to see the levers.` };
  }
  return null;
}

const DAY = 864e5;
/** Out-of-date holdings (Estimated: 180 days, others: 35) and the net worth point from about a week ago. */
export function freshness(holdings: Holding[], history: { day: string; reported: number }[]) {
  const now = Date.now();
  const stale = holdings.filter((h) => (now - Date.parse(h.as_of)) / DAY > (h.tag === "Estimated" ? 180 : 35));
  const weekAgo = [...history].reverse().find((p) => (now - Date.parse(p.day)) / DAY >= 6);
  return { stale, weekAgo };
}
