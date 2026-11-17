from datetime import date

import pytest

from steady import lrs, networth as nw, targets as t, xirr as x


def lakh(v):  # rupees -> lakh
    return v / 1e5


def test_blueprint_worked_example():
    a = t.safety_net(1_50_000, 6, 1, 0.065)
    b = t.home(10_000, 1200, 0.25, 5, 0.08, 0.08)
    c = t.education(40_00_000, 20, 0.09, 0.10)
    d = t.financial_independence(18_00_000, 16, 0.03, 0.055, 0.10)
    e = t.runway(1_50_000, 18, 30_00_000, 4, 0.08)
    assert a.future_amount == pytest.approx(9.50e5, rel=0.002)
    assert a.monthly_needed == pytest.approx(76_800, rel=0.01)
    assert b.detail["future_price"] == pytest.approx(1.76e7, rel=0.005)
    assert b.detail["down_payment"] == pytest.approx(44.1e5, rel=0.005)
    assert b.monthly_needed == pytest.approx(60_000, rel=0.01)
    assert c.future_amount == pytest.approx(2.24e7, rel=0.005)
    assert c.monthly_needed == pytest.approx(29_500, rel=0.01)
    assert d.detail["annual_spend_then"] == pytest.approx(42.4e5, rel=0.005)
    assert d.future_amount == pytest.approx(14.1e7, rel=0.005)
    assert d.monthly_needed == pytest.approx(3.00e5, rel=0.01)
    assert e.future_amount == pytest.approx(63.4e5, rel=0.005)
    assert e.monthly_needed == pytest.approx(1.13e5, rel=0.01)
    total = sum(g.monthly_needed for g in (a, b, c, d, e))
    assert lakh(total) == pytest.approx(5.79, abs=0.05)


def test_fi_levers():
    spend = t.future_cost(18_00_000, 0.055, 16)
    assert t.fi_corpus(spend, 0.04) == pytest.approx(10.6e7, rel=0.01)
    assert t.fi_corpus(spend, 0.025) == pytest.approx(17.0e7, rel=0.01)
    corpus = t.fi_corpus(spend, 0.03)
    assert t.coast_number(corpus, 0.10, 16) == pytest.approx(3.08e7, rel=0.01)


def test_return_bands():
    assert t.return_for_horizon(1) == 0.065
    assert t.return_for_horizon(5) == 0.08
    assert t.return_for_horizon(16) == 0.10


def test_status():
    assert t.status(100, 120, 0.2) == "On track"
    assert t.status(100, 70, 0.2) == "Stretch"
    assert t.status(100, 30, 0.2) == "Not feasible"
    assert t.status(100, 0, 1.0) == "Funded"


def test_networth_dual_view():
    h = [nw.Holding("Flat", "property", 1_00_00_000, "Estimated"),
         nw.Holding("ESOP unvested", "esop_unvested", 20_00_000),
         nw.Holding("MF", "mf", 50_00_000)]
    r = nw.net_worth(h, [nw.Liability("Home loan", 40_00_000)])
    assert r["reported"] == 1_30_00_000
    assert r["conservative"] == 95_00_000
    assert r["gap"] == 35_00_000


def test_xirr_simple():
    r = x.xirr([(date(2025, 1, 1), -100), (date(2026, 1, 1), 110)])
    assert r == pytest.approx(0.10, abs=1e-3)


def test_lrs_tcs():
    s = lrs.lrs_status(60_000, 50_00_000)
    assert s.tcs_inr == pytest.approx(8_00_000)
    assert not s.warn
    assert lrs.lrs_status(210_000, 1_80_00_000).warn
