import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { snapshot, inr, rupeeExact, goalCounts } from "@/lib/data";
import { Card, Chip, Layers, Progress, StatusChip, Illustrative } from "@/components/ui";

export default function Home() {
  const { good, total } = goalCounts();
  const nw = snapshot.net_worth;
  const home = snapshot.goals.find((g) => g.key === "home")!;
  const cash = snapshot.holdings.find((h) => h.class === "cash")!;
  const move = 50_000;
  const behind = home.gap_per_month;
  const fi = snapshot.goals.find((g) => g.key === "fi")!;

  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm text-muted">Monday 16 Nov</p>
        <h1 className="num text-[32px] leading-tight md:text-4xl">
          You are on track for {good} of {total} goals.
        </h1>
      </header>

      <Card>
        <p className="text-sm text-muted">Net worth</p>
        <p className="num text-[40px] leading-none md:text-[56px]">{inr(nw.reported)}</p>
        <p className="mt-2 text-sm">
          <span className="font-semibold text-funded">
            Up {inr(snapshot.net_worth_change_week)} this week.
          </span>{" "}
          <span className="text-muted">Cautious view: {inr(nw.conservative)}.</span>
        </p>
        <Layers
          why={<>The cautious view marks the flat down 15%, leaves out unvested ESOPs, and counts your loan in full. The gap of {inr(nw.gap)} is shown in every brief.</>}
          working={
            <>reported = Σ holdings − liabilities = {rupeeExact(nw.reported)}<br />
              conservative = reported − property haircut(15%) − unvested ESOPs = {rupeeExact(nw.conservative)}<br />
              gap = {rupeeExact(nw.gap)} · as of {snapshot.as_of}</>
          }
        />
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="num text-xl">Your targets</h2>
          <Link href="/targets" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-teal">
            All targets <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        <ul className="space-y-4">
          {snapshot.goals.map((g) => (
            <li key={g.key}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-medium">{g.label}</span>
                <StatusChip status={g.status} />
              </div>
              <Progress value={g.pct_funded} status={g.status} label={`${g.label} funded`} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          {fi.label} needs about {inr(fi.monthly_needed)} a month. You put in {inr(fi.monthly_invested)}.
        </p>
      </Card>

      <section className="rounded-[14px] bg-teal p-5 text-white" aria-labelledby="one-thing">
        <h2 id="one-thing" className="text-sm font-semibold uppercase tracking-wide text-white/80">One thing to do</h2>
        <p className="num mt-1 text-2xl leading-snug">
          Move {rupeeExact(move)} of idle cash into your home fund.
        </p>
        <p className="mt-2 text-white/85">
          {rupeeExact(cash.value)} is sitting in savings and earns little. Your home goal is about {rupeeExact(Math.round(behind / 1000) * 1000)} a month behind.
        </p>
        <p className="mt-3 text-sm text-white/80">You place the transfer yourself. Steady never moves money.</p>
      </section>

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Chip tone="high">Confidence: High</Chip>
        <span>All data under 7 days old.</span>
        <Link href="/brief" className="ml-auto inline-flex min-h-11 items-center font-medium text-teal">Read the full brief</Link>
      </div>
      <Illustrative />
    </div>
  );
}
