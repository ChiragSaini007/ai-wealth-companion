"use client";
import { useState } from "react";
import { snapshot, inr, rupeeExact, goalCounts } from "@/lib/data";
import { Card, Chip, Layers, PageTitle, StatusChip, Illustrative } from "@/components/ui";

type Label = "Reported" | "Coincident" | "Unknown";
const digest: { asset: string; move: string; driver: string; label: Label; source: string }[] = [
  { asset: "USD/INR", move: "Rupee hit a six-month high of 93.70 on 9 Nov, up more than 3% from its record low.",
    driver: "Fall in crude oil and renewed foreign inflows.", label: "Reported", source: "Kotak Neo, 9 Nov 2026" },
  { asset: "US stocks", move: "S&P 500 fell 4.4% to 7,353.73 on 4-5 Nov, its worst day since April 2025. Nasdaq fell 5.5%.",
    driver: "AI-stock selloff and worries about AI spending.", label: "Reported", source: "AP, 5 Nov 2026" },
  { asset: "10-year G-sec", move: "About 7.15-7.20% on 10-11 Nov, after the highest level since March 2023 in late October.",
    driver: "The RBI hiked on 7 Oct, but no source names that as the cause of the daily move.", label: "Coincident", source: "Trading Economics, Nov 2026" },
  { asset: "Gold (24K)", move: "Reported fall of ₹2,620 per 10 g from Monday's level on 11 Nov.",
    driver: "Not confirmed in the sources collected.", label: "Unknown", source: "HDFC Sky, 11 Nov 2026" },
];
const tone = { Reported: "high", Coincident: "med", Unknown: "muted" } as const;

export default function BriefPage() {
  const [tab, setTab] = useState<"weekly" | "daily">("weekly");
  const { good, total } = goalCounts();
  const nw = snapshot.net_worth;
  const home = snapshot.goals.find((g) => g.key === "home")!;
  const fi = snapshot.goals.find((g) => g.key === "fi")!;
  const cash = snapshot.holdings.find((h) => h.class === "cash")!;

  return (
    <div>
      <PageTitle title="Brief" sub="One weekly brief. One daily digest. Nothing more unless it matters." />
      <div role="tablist" aria-label="Brief type" className="mb-4 inline-flex rounded-full border border-line bg-surface p-1">
        {(["weekly", "daily"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`min-h-11 rounded-full px-5 text-sm font-semibold ${tab === t ? "bg-teal text-white" : "text-muted"}`}>
            {t === "weekly" ? "Weekly brief" : "Daily digest"}
          </button>
        ))}
      </div>

      {tab === "weekly" ? (
        <Card as="article">
          <p className="text-sm text-muted">Monday 16 Nov: your money</p>
          <h2 className="num mt-1 text-2xl">You are on track for {good} of {total} goals.</h2>
          <p className="mt-3">
            Net worth {inr(nw.reported)}, up {inr(snapshot.net_worth_change_week)} this week. Cautious view: {inr(nw.conservative)}.
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {snapshot.goals.map((g) => (
              <li key={g.key} className="flex items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2 text-sm">
                {g.label} <StatusChip status={g.status} />
              </li>
            ))}
          </ul>
          <p className="mt-4">
            Independence needs about {inr(fi.monthly_needed)} a month; you invest {inr(fi.monthly_invested)}.
          </p>
          <p className="mt-4 rounded-lg bg-teal-light/70 p-3">
            <strong>One thing to do:</strong> move {rupeeExact(50_000)} of idle cash into your home fund. It earns little where it
            is, and the home goal is about {rupeeExact(Math.round(home.gap_per_month / 1000) * 1000)} a month behind.
          </p>
          <div className="mt-4 flex items-center gap-2"><Chip tone="high">Confidence: High</Chip>
            <span className="text-xs text-muted">All data under 7 days old.</span></div>
          <Layers
            why={<>Independence is the gap: at 3% withdrawal it needs a corpus of {inr(fi.future_amount)}. Cash of {rupeeExact(cash.value)} is above your buffer, and the home goal is the nearest one behind.</>}
            working={<>goal_status(home) = {home.status}<br />needed = {rupeeExact(home.monthly_needed)}/mo · invested = {rupeeExact(home.monthly_invested)}/mo<br />
              gap = {rupeeExact(home.gap_per_month)}/mo · data: ledger {snapshot.as_of}</>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">After the Indian market close. At most five items. &ldquo;Nothing material today&rdquo; is a valid digest.</p>
          {digest.map((d) => (
            <Card as="article" key={d.asset}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <h2 className="num text-lg">{d.asset}</h2>
                <Chip tone={tone[d.label]}>{d.label}</Chip>
              </div>
              <p>{d.move}</p>
              <Layers
                why={<><strong>Reported driver:</strong> {d.driver}</>}
                working={<>label = {d.label}<br />source = {d.source}<br />rule: no causal claim without a source. Timing is not causation.</>}
              />
            </Card>
          ))}
          <p className="text-xs text-muted">Example built from the blueprint&apos;s sample data, not a live run.</p>
        </div>
      )}
      <Illustrative />
    </div>
  );
}
