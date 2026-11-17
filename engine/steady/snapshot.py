"""Builds the demo snapshot the UI reads. Every figure is computed here, none typed by hand.
Persona and balances are illustrative (blueprint section 6), not real data."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from . import lrs, networth as nw, targets as t

INVESTABLE = 2_00_000  # per month, assumption from the blueprint example
PREV_WEEK_REPORTED = 1_90_10_000  # illustrative input: last Monday's reported net worth


def scenarios(g: t.GoalResult, goal_args: dict) -> dict:
    """Base / conservative / optimistic monthly need. Defaults: return -/+2 pts, inflation +/-1.5 pts."""
    out = {}
    for name, dr, di in (("conservative", -0.02, 0.015), ("base", 0.0, 0.0), ("optimistic", 0.02, -0.015)):
        r = goal_args["ret"] + dr
        i = goal_args["infl"] + di
        fut = goal_args["future"](i)
        out[name] = round(t.monthly_investment(fut, r, g.horizon_years))
    return out


def build() -> dict:
    goals = [
        t.safety_net(1_50_000, 6, 1),
        t.home(10_000, 1200, 0.25, 5),
        t.education(40_00_000, 20),
        t.financial_independence(18_00_000, 16),
        t.runway(1_50_000, 18, 30_00_000, 4),
    ]
    sc_args = {
        "safety_net": lambda g: {"ret": g.annual_return, "infl": g.inflation, "future": lambda i: t.future_cost(1_50_000 * 6, i, g.horizon_years)},
        "home": lambda g: {"ret": g.annual_return, "infl": g.inflation, "future": lambda i: t.future_cost(10_000 * 1200, i, g.horizon_years) * 0.25},
        "education": lambda g: {"ret": g.annual_return, "infl": g.inflation, "future": lambda i: t.future_cost(40_00_000, i, g.horizon_years)},
        "fi": lambda g: {"ret": g.annual_return, "infl": g.inflation, "future": lambda i: t.fi_corpus(t.future_cost(18_00_000, i, g.horizon_years), 0.03)},
        "runway": lambda g: {"ret": g.annual_return, "infl": g.inflation, "future": lambda i: t.future_cost(1_50_000 * 18, i, g.horizon_years) + 30_00_000},
    }
    # Illustrative current corpus tagged per goal, and monthly SIP already running per goal.
    funded = {"safety_net": 9_60_000, "home": 14_00_000, "education": 6_00_000,
              "fi": 38_00_000, "runway": 12_00_000}
    sips = {"safety_net": 0, "home": 51_000, "education": 30_000, "fi": 1_20_000, "runway": 1_15_000}
    out_goals = []
    for g in goals:
        pct = funded[g.key] / g.future_amount
        # share of the future amount already funded by growth of today's pot
        grown = funded[g.key] * (1 + g.annual_return) ** g.horizon_years
        pct_funded = min(1.0, grown / g.future_amount)
        s = t.status(g.monthly_needed, sips[g.key], 1.0 if funded[g.key] >= g.future_amount else pct_funded)
        out_goals.append({
            "key": g.key, "label": g.label, "years": g.horizon_years,
            "inflation": g.inflation, "return": g.annual_return,
            "future_amount": round(g.future_amount),
            "monthly_needed": round(g.monthly_needed),
            "monthly_invested": sips[g.key],
            "gap_per_month": round(max(0, g.monthly_needed - sips[g.key])),
            "pct_funded": round(max(pct, pct_funded), 4),
            "scenarios": scenarios(g, sc_args[g.key](g)),
            "status": s, "detail": {k: round(v, 4) if isinstance(v, float) else v for k, v in g.detail.items()},
        })
    total_needed = sum(g["monthly_needed"] for g in out_goals)

    holdings = [
        nw.Holding("Direct equity", "equity", 22_00_000, "Live", "2026-11-16", "fi"),
        nw.Holding("Mutual funds", "mf", 41_00_000, "Statement", "2026-11-10", "education"),
        nw.Holding("US stocks (INR)", "foreign", 9_00_000, "Statement", "2026-11-10", "education"),
        nw.Holding("Fixed deposits", "fd", 18_00_000, "Statement", "2026-11-05", "safety_net"),
        nw.Holding("Gold (ETF + jewellery)", "gold", 7_00_000, "Estimated", "2026-11-08"),
        nw.Holding("EPF / PPF / NPS", "epf", 28_00_000, "Statement", "2026-10-31", "fi"),
        nw.Holding("Flat (Bengaluru)", "property", 95_00_000, "Estimated", "2026-06-20"),
        nw.Holding("Vested ESOPs", "esop_vested", 8_00_000, "Estimated", "2026-09-30"),
        nw.Holding("Unvested ESOPs", "esop_unvested", 12_00_000, "Estimated", "2026-09-30"),
        nw.Holding("Savings and idle cash", "cash", 4_20_000, "Live", "2026-11-16", "home"),
    ]
    loans = [nw.Liability("Home loan", 52_00_000)]
    worth = nw.net_worth(holdings, loans)
    alloc = nw.allocation(holdings)

    fx = lrs.lrs_status(remitted_usd=9_500, remitted_inr=8_90_000)
    return {
        "persona": "Illustrative, age 34, Bengaluru, Rs 1.5 lakh a month",
        "as_of": "2026-11-16",
        "investable_per_month": INVESTABLE,
        "total_monthly_needed": total_needed,
        "shortfall_per_month": max(0, total_needed - INVESTABLE),
        "goals": out_goals,
        "net_worth": {k: round(v) for k, v in worth.items()},
        "net_worth_change_week": round(worth["reported"] - PREV_WEEK_REPORTED),
        "holdings": [{"name": h.name, "class": h.asset_class, "value": h.value, "tag": h.tag,
                      "as_of": h.as_of, "conservative": round(nw.conservative_value(h)),
                      "share": round(h.value / sum(x.value for x in holdings), 4)} for h in holdings],
        "allocation": {k: round(v, 4) for k, v in alloc.items()},
        "lrs": {"used_usd": fx.used_usd, "remaining_usd": fx.remaining_usd,
                "pct_used": round(fx.pct_used, 4), "tcs_inr": round(fx.tcs_inr),
                "rules_as_of": lrs.RULES_AS_OF},
        "levers": {
            "fi_corpus_by_withdrawal": {
                str(w): round(t.fi_corpus(out_goals[3]["detail"]["annual_spend_then"], w))
                for w in (0.04, 0.03, 0.025)},
            "fi_monthly_by_return": {
                str(r): round(t.monthly_investment(out_goals[3]["future_amount"], r, 16))
                for r in (0.08, 0.10, 0.12)},
            "education_cost_by_inflation": {
                str(i): round(t.future_cost(40_00_000, i, 20)) for i in (0.07, 0.09, 0.12)},
        },
    }


if __name__ == "__main__":
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("snapshot.json")
    dest.write_text(json.dumps(build(), indent=2))
    print(f"wrote {dest}")
