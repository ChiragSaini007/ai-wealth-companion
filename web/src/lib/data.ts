import raw from "@/data/snapshot.json";

export type Status = "Funded" | "On track" | "Stretch" | "Not feasible";
type RawGoal = (typeof raw.goals)[number];
export type Goal = Omit<RawGoal, "status"> & { status: Status };
export const snapshot = raw as unknown as Omit<typeof raw, "goals"> & { goals: Goal[] };

/** Rupees in Indian short form: 1.84 crore, 4.2 lakh, 9,000. */
export function inr(v: number, opts: { compact?: boolean } = {}): string {
  const n = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (n >= 1e7) return `${sign}₹${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `${sign}₹${(n / 1e5).toFixed(opts.compact ? 1 : 2)} lakh`;
  return `${sign}₹${Math.round(n).toLocaleString("en-IN")}`;
}

export const rupeeExact = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;
export const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;

export function goalCounts() {
  const good = snapshot.goals.filter((g) => g.status === "Funded" || g.status === "On track").length;
  return { good, total: snapshot.goals.length };
}
