"""Target math (blueprint section 6, step 2). Pure functions, no I/O."""
from __future__ import annotations

from dataclasses import dataclass

RETURN_BY_HORIZON = ((3, 0.065), (7, 0.08), (float("inf"), 0.10))
BASE_INFLATION = {"general": 0.055, "education": 0.09, "medical": 0.115, "property": 0.08}


def return_for_horizon(years: float) -> float:
    for limit, rate in RETURN_BY_HORIZON:
        if years < limit:
            return rate
    return RETURN_BY_HORIZON[-1][1]


def future_cost(cost_today: float, inflation: float, years: float) -> float:
    return cost_today * (1 + inflation) ** years


def monthly_investment(future_amount: float, annual_return: float, years: float) -> float:
    """F x i / ((1 + i)^n - 1), i = annual return / 12, n = months."""
    n = round(years * 12)
    i = annual_return / 12
    if n <= 0:
        raise ValueError("horizon must be positive")
    if i == 0:
        return future_amount / n
    return future_amount * i / ((1 + i) ** n - 1)


def fi_corpus(annual_spend_then: float, withdrawal_rate: float = 0.03) -> float:
    return annual_spend_then / withdrawal_rate


def coast_number(corpus: float, annual_return: float, years: float) -> float:
    return corpus / (1 + annual_return) ** years


@dataclass(frozen=True)
class GoalResult:
    key: str
    label: str
    horizon_years: float
    inflation: float
    annual_return: float
    future_amount: float
    monthly_needed: float
    detail: dict


def _result(key, label, years, infl, ret, future, detail=None) -> GoalResult:
    return GoalResult(key, label, years, infl, ret, future,
                      monthly_investment(future, ret, years), detail or {})


def safety_net(monthly_spend: float, months: int = 6, years: float = 1, ret: float | None = None) -> GoalResult:
    ret = return_for_horizon(years) if ret is None else ret
    infl = BASE_INFLATION["general"]
    return _result("safety_net", "Safety net", years, infl, ret,
                   future_cost(monthly_spend * months, infl, years))


def home(price_per_sqft: float, area_sqft: float, down_pct: float, years: float,
         growth: float | None = None, ret: float | None = None) -> GoalResult:
    growth = BASE_INFLATION["property"] if growth is None else growth
    ret = return_for_horizon(years) if ret is None else ret
    price = future_cost(price_per_sqft * area_sqft, growth, years)
    return _result("home", "Home", years, growth, ret, price * down_pct,
                   {"future_price": price, "down_payment": price * down_pct})


def education(cost_today: float, years: float, inflation: float | None = None,
              ret: float | None = None) -> GoalResult:
    inflation = BASE_INFLATION["education"] if inflation is None else inflation
    ret = return_for_horizon(years) if ret is None else ret
    return _result("education", "Child's education", years, inflation, ret,
                   future_cost(cost_today, inflation, years))


def financial_independence(annual_spend_today: float, years: float, withdrawal: float = 0.03,
                           inflation: float | None = None, ret: float | None = None) -> GoalResult:
    inflation = BASE_INFLATION["general"] if inflation is None else inflation
    ret = return_for_horizon(years) if ret is None else ret
    spend_then = future_cost(annual_spend_today, inflation, years)
    corpus = fi_corpus(spend_then, withdrawal)
    return _result("fi", "Financial independence", years, inflation, ret, corpus,
                   {"annual_spend_then": spend_then, "withdrawal": withdrawal,
                    "coast_number": coast_number(corpus, ret, years)})


def runway(monthly_spend: float, months: int, seed: float, years: float,
           ret: float | None = None) -> GoalResult:
    ret = return_for_horizon(years) if ret is None else ret
    infl = BASE_INFLATION["general"]
    return _result("runway", "Founder runway", years, infl, ret,
                   future_cost(monthly_spend * months, infl, years) + seed)


def status(monthly_needed: float, monthly_invested: float, funded_pct: float) -> str:
    """Funded / On track / Stretch / Not feasible (section 6, step 3)."""
    if funded_pct >= 1.0:
        return "Funded"
    if monthly_invested >= monthly_needed:
        return "On track"
    if monthly_invested >= 0.6 * monthly_needed:
        return "Stretch"
    return "Not feasible"
