import { test } from "node:test";
import assert from "node:assert/strict";
import { computeGoal, goalStatus, netWorth, monthlyInvestment } from "./engine.ts";

const near = (a: number, b: number, rel = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel, `${a} vs ${b}`);

test("blueprint worked example (matches Python engine)", () => {
  const a = computeGoal("safety_net", 1, { monthly_spend: 150000, months: 6 });
  const b = computeGoal("home", 5, { price_per_sqft: 10000, area: 1200, down_pct: 25 });
  const c = computeGoal("education", 20, { cost_today: 4000000 });
  const d = computeGoal("fi", 16, { annual_spend_today: 1800000, withdrawal_pct: 3 });
  const e = computeGoal("runway", 4, { monthly_spend: 150000, months: 18, seed: 3000000 });
  near(a.monthly, 76800); near(b.monthly, 60000); near(c.monthly, 29500); near(d.monthly, 300000); near(e.monthly, 113000);
  near(d.future, 14.1e7, 0.005);
  near([a, b, c, d, e].reduce((s, g) => s + g.monthly, 0), 579000, 0.01);
});

test("scenarios order and status rules", () => {
  const s = computeGoal("education", 20, { cost_today: 4000000 }).scenarios;
  assert.ok(s.conservative > s.base && s.base > s.optimistic);
  assert.equal(goalStatus(100, 120, 0.2), "On track");
  assert.equal(goalStatus(100, 70, 0.2), "Stretch");
  assert.equal(goalStatus(100, 30, 0.2), "Not feasible");
  assert.equal(goalStatus(100, 0, 1), "Funded");
});

test("dual net worth", () => {
  const r = netWorth([{ asset_class: "property", value: 1e7 }, { asset_class: "esop_unvested", value: 2e6 }, { asset_class: "mf", value: 5e6 }], [{ outstanding: 4e6 }]);
  assert.equal(r.reported, 13e6); assert.equal(r.conservative, 9.5e6); assert.equal(r.gap, 3.5e6);
});

test("zero horizon rejected", () => assert.throws(() => monthlyInvestment(1, 0.1, 0)));
