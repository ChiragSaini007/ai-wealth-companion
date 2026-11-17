"""LRS headroom and TCS tracker (blueprint section 13). Thresholds are dated inputs."""
from __future__ import annotations

from dataclasses import dataclass

# Rule as researched Nov 2026. Confirm with your bank and a CA; re-check each Budget.
LRS_LIMIT_USD = 250_000
TCS_THRESHOLD_INR = 10_00_000
TCS_RATE = 0.20
RULES_AS_OF = "2026-11-16"


@dataclass(frozen=True)
class LrsStatus:
    used_usd: float
    remaining_usd: float
    pct_used: float
    warn: bool
    tcs_inr: float


def lrs_status(remitted_usd: float, remitted_inr: float) -> LrsStatus:
    pct = remitted_usd / LRS_LIMIT_USD
    tcs = max(0.0, remitted_inr - TCS_THRESHOLD_INR) * TCS_RATE
    return LrsStatus(remitted_usd, LRS_LIMIT_USD - remitted_usd, pct, pct >= 0.8, tcs)
