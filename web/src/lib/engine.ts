// TypeScript port of engine/steady (Python). Parity is enforced by engine.test.ts against the blueprint's worked example.
export const BASE_INFLATION = { general: 0.055, education: 0.09, medical: 0.115, property: 0.08 } as const;
export type Category = keyof typeof BASE_INFLATION;
export type Status = "Funded" | "On track" | "Stretch" | "Not feasible";

export const returnForHorizon = (years: number) => (years < 3 ? 0.065 : years < 7 ? 0.08 : 0.1);
export const futureCost = (cost: number, infl: number, years: number) => cost * (1 + infl) ** years;

export function monthlyInvestment(future: number, annualReturn: number, years: number): number {
  const n = Math.round(years * 12);
  if (n <= 0) throw new Error("horizon must be positive");
  const i = annualReturn / 12;
  return i === 0 ? future / n : (future * i) / ((1 + i) ** n - 1);
}
export const fiCorpus = (annualSpendThen: number, w = 0.03) => annualSpendThen / w;
export const coastNumber = (corpus: number, r: number, years: number) => corpus / (1 + r) ** years;

export type GoalKind = "safety_net" | "home" | "education" | "fi" | "runway" | "other";
export const GOAL_KINDS: { kind: GoalKind; label: string; fields: { key: string; label: string; placeholder: string; optional?: boolean }[] }[] = [
  { kind: "safety_net", label: "Safety net", fields: [
    { key: "monthly_spend", label: "Monthly spend (₹)", placeholder: "150000" },
    { key: "months", label: "Months of cover", placeholder: "6" }] },
  { kind: "home", label: "Home", fields: [
    { key: "price_per_sqft", label: "Price per sq ft today (₹)", placeholder: "10000" },
    { key: "area", label: "Area (sq ft)", placeholder: "1200" },
    { key: "down_pct", label: "Down payment (%)", placeholder: "25" }] },
  { kind: "education", label: "Child's education", fields: [{ key: "cost_today", label: "Cost today (₹)", placeholder: "4000000" }] },
  { kind: "fi", label: "Financial independence", fields: [
    { key: "annual_spend_today", label: "Annual spend today (₹)", placeholder: "1800000" },
    { key: "withdrawal_pct", label: "Withdrawal rate (%)", placeholder: "3", optional: true }] },
  { kind: "runway", label: "Founder runway / sabbatical", fields: [
    { key: "monthly_spend", label: "Monthly spend (₹)", placeholder: "150000" },
    { key: "months", label: "Months", placeholder: "18" },
    { key: "seed", label: "Seed amount (₹)", placeholder: "3000000", optional: true }] },
  { kind: "other", label: "Other one-time cost", fields: [{ key: "cost_today", label: "Cost today (₹)", placeholder: "1000000" }] },
];

export type Params = Record<string, number>;
type Base = { future: number; inflation: number; detail: Record<string, number> };

function base(kind: GoalKind, years: number, p: Params, dInfl = 0): Base {
  const g = BASE_INFLATION.general + dInfl;
  switch (kind) {
    case "safety_net": return { future: futureCost(p.monthly_spend * (p.months || 6), g, years), inflation: g, detail: {} };
    case "home": {
      const i = BASE_INFLATION.property + dInfl;
      const price = futureCost(p.price_per_sqft * p.area, i, years);
      const down = price * (p.down_pct / 100);
      return { future: down, inflation: i, detail: { future_price: price, down_payment: down } };
    }
    case "education": { const i = BASE_INFLATION.education + dInfl; return { future: futureCost(p.cost_today, i, years), inflation: i, detail: {} }; }
    case "fi": {
      const w = (p.withdrawal_pct || 3) / 100;
      const spend = futureCost(p.annual_spend_today, g, years);
      return { future: fiCorpus(spend, w), inflation: g, detail: { annual_spend_then: spend, withdrawal: w } };
    }
    case "runway": return { future: futureCost(p.monthly_spend * p.months, g, years) + (p.seed || 0), inflation: g, detail: {} };
    default: return { future: futureCost(p.cost_today, g, years), inflation: g, detail: {} };
  }
}

export type GoalResult = {
  future: number; monthly: number; inflation: number; ret: number; detail: Record<string, number>;
  scenarios: { conservative: number; base: number; optimistic: number };
};

/** Base, conservative (return -2 pts, inflation +1.5 pts) and optimistic (+2, -1.5). */
export function computeGoal(kind: GoalKind, years: number, p: Params): GoalResult {
  const ret = returnForHorizon(years);
  const b = base(kind, years, p);
  const at = (dr: number, di: number) => monthlyInvestment(base(kind, years, p, di).future, ret + dr, years);
  return {
    future: b.future, monthly: monthlyInvestment(b.future, ret, years), inflation: b.inflation, ret, detail: b.detail,
    scenarios: { conservative: at(-0.02, 0.015), base: at(0, 0), optimistic: at(0.02, -0.015) },
  };
}

/** Share of the future amount covered by today's pot, grown at the assumed return. */
export function pctFunded(current: number, future: number, ret: number, years: number) {
  return Math.min(1, (current * (1 + ret) ** years) / future);
}

export function goalStatus(monthlyNeeded: number, monthlyInvested: number, funded: number): Status {
  if (funded >= 1) return "Funded";
  if (monthlyInvested >= monthlyNeeded) return "On track";
  if (monthlyInvested >= 0.6 * monthlyNeeded) return "Stretch";
  return "Not feasible";
}

// ---- Net worth (blueprint section 5) ----
export const PROPERTY_HAIRCUT = 0.15;
export type AssetClass = "equity" | "mf" | "foreign" | "fd" | "gold" | "epf" | "property" | "esop_vested" | "esop_unvested" | "cash" | "other";
export const ASSET_CLASSES: { value: AssetClass; label: string }[] = [
  { value: "equity", label: "Direct equity" }, { value: "mf", label: "Mutual funds" }, { value: "foreign", label: "Foreign stocks / funds" },
  { value: "fd", label: "Fixed deposits / RDs" }, { value: "gold", label: "Gold" }, { value: "epf", label: "EPF / PPF / NPS" },
  { value: "property", label: "Property" }, { value: "esop_vested", label: "ESOPs (vested)" }, { value: "esop_unvested", label: "ESOPs (unvested)" },
  { value: "cash", label: "Cash / savings" }, { value: "other", label: "Other" },
];
export const conservativeValue = (cls: string, v: number) =>
  cls === "property" ? v * (1 - PROPERTY_HAIRCUT) : cls === "esop_unvested" ? 0 : v;

export function netWorth(holdings: { asset_class: string; value: number }[], liabilities: { outstanding: number }[]) {
  const debt = liabilities.reduce((s, l) => s + l.outstanding, 0);
  const reported = holdings.reduce((s, h) => s + h.value, 0) - debt;
  const conservative = holdings.reduce((s, h) => s + conservativeValue(h.asset_class, h.value), 0) - debt;
  return { reported, conservative, gap: reported - conservative, liabilities: debt };
}
