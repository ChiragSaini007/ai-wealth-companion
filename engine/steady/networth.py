"""Dual net worth (blueprint section 5): Reported vs Conservative."""
from __future__ import annotations

from dataclasses import dataclass

PROPERTY_HAIRCUT = 0.15
GOLD_JEWELLERY_MELT = 1.0  # jewellery is already entered at melt value


@dataclass(frozen=True)
class Holding:
    name: str
    asset_class: str          # equity, mf, fd, gold, property, epf, esop_vested, esop_unvested, cash, foreign
    value: float              # INR
    tag: str = "Statement"    # Live | Statement | Estimated | User-entered
    as_of: str = ""
    goal: str | None = None


@dataclass(frozen=True)
class Liability:
    name: str
    outstanding: float


def conservative_value(h: Holding) -> float:
    if h.asset_class == "property":
        return h.value * (1 - PROPERTY_HAIRCUT)
    if h.asset_class == "esop_unvested":
        return 0.0
    return h.value


def net_worth(holdings: list[Holding], liabilities: list[Liability]) -> dict:
    debt = sum(l.outstanding for l in liabilities)
    reported = sum(h.value for h in holdings) - debt
    conservative = sum(conservative_value(h) for h in holdings) - debt
    return {"reported": reported, "conservative": conservative,
            "gap": reported - conservative, "liabilities": debt}


def allocation(holdings: list[Holding]) -> dict[str, float]:
    total = sum(h.value for h in holdings)
    out: dict[str, float] = {}
    for h in holdings:
        out[h.asset_class] = out.get(h.asset_class, 0.0) + h.value / total
    return out
