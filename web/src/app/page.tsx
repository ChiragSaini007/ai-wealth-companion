import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { inr, pct, rupeeExact } from "@/lib/data";
import { freshness, loadAll, oneThing, viewGoals } from "@/lib/user";
import { netWorth, ASSET_CLASSES } from "@/lib/engine";
import { Card, Chip, Layers, Progress, StatusChip, btnCls, btnGhost } from "@/components/ui";
import { NetWorthChart } from "@/components/NetWorthChart";

export default async function Home() {
  const { userId } = await auth();
  if (!userId) return <Landing />;
  const { profile, holdings, liabilities, goals: rows, history } = await loadAll(userId);
  if (!profile?.consent_at) redirect("/onboarding");

  const goals = viewGoals(rows);
  const nw = netWorth(holdings, liabilities);
  const good = goals.filter((g) => g.status === "Funded" || g.status === "On track").length;
  const need = goals.reduce((s, g) => s + g.monthly, 0);
  const have = profile.investable ?? 0;
  const action = oneThing(profile, holdings, goals);
  const { stale, weekAgo } = freshness(holdings, history);
  const alloc = Object.entries(holdings.reduce<Record<string, number>>((a, h) => ({ ...a, [h.asset_class]: (a[h.asset_class] ?? 0) + h.value }), {}))
    .sort((a, b) => b[1] - a[1]);
  const total = holdings.reduce((s, h) => s + h.value, 0);

  if (!holdings.length && !goals.length) {
    return (
      <div className="space-y-4">
        <h1 className="num text-[32px] leading-tight">Welcome. Let&apos;s map your money.</h1>
        <Card>
          <ol className="list-decimal space-y-2 pl-5">
            <li><Link href="/holdings" className="font-medium text-teal">Add your investments and loans.</Link> Rough values are fine to start.</li>
            <li><Link href="/targets" className="font-medium text-teal">Set your first target.</Link> Steady turns it into a monthly number with a range.</li>
            <li>Come back weekly. Your net worth and goal progress track themselves.</li>
          </ol>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="num text-[32px] leading-tight md:text-4xl">
          {goals.length ? <>You are on track for {good} of {goals.length} {goals.length === 1 ? "goal" : "goals"}.</> : "Your money at a glance."}
        </h1>
      </header>

      <Card>
        <p className="text-sm text-muted">Net worth</p>
        <p className="num text-[40px] leading-none md:text-[56px]">{inr(nw.reported)}</p>
        <p className="mt-2 text-sm">
          {weekAgo && <span className={`font-semibold ${nw.reported >= weekAgo.reported ? "text-funded" : "text-notfeasible"}`}>
            {nw.reported >= weekAgo.reported ? "Up" : "Down"} {inr(Math.abs(nw.reported - weekAgo.reported))} this week.{" "}</span>}
          <span className="text-muted">Cautious view: {inr(nw.conservative)}.</span>
        </p>
        <NetWorthChart points={history} />
        <Layers
          why={<>The cautious view marks property down 15%, leaves out unvested ESOPs, and counts loans in full. The gap of {inr(nw.gap)} is shown so you see both.</>}
          working={<>reported = Σ holdings − liabilities = {rupeeExact(nw.reported)}<br />conservative = {rupeeExact(nw.conservative)}<br />gap = {rupeeExact(nw.gap)}</>}
        />
      </Card>

      {action && (
        <section className="rounded-[14px] bg-teal p-5 text-white" aria-labelledby="one-thing">
          <h2 id="one-thing" className="text-sm font-semibold uppercase tracking-wide text-white/80">One thing to do</h2>
          <p className="num mt-1 text-2xl leading-snug">{action.headline}</p>
          <p className="mt-2 text-white/85">{action.reason}</p>
          <p className="mt-3 text-sm text-white/80">You place the transfer yourself. Steady never moves money.</p>
        </section>
      )}

      {goals.length > 0 && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="num text-xl">Your targets</h2>
            <Link href="/targets" className="inline-flex min-h-11 items-center text-sm font-medium text-teal">Manage</Link>
          </div>
          <ul className="space-y-4">
            {goals.map((g) => (
              <li key={g.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-medium">{g.label}</span><StatusChip status={g.status} />
                </div>
                <Progress value={g.pct} status={g.status} label={`${g.label} funded`} />
                <p className="mt-1 text-xs text-muted">{pct(g.pct)} funded · needs {rupeeExact(g.monthly)} a month</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            Together they need {inr(need)} a month. You plan to invest {inr(have)}.{need > have ? ` Short by about ${inr(need - have)}; see levers in Targets.` : ""}
          </p>
        </Card>
      )}

      {alloc.length > 0 && (
        <Card>
          <h2 className="num mb-3 text-xl">Where it sits</h2>
          <ul className="space-y-2 text-sm">
            {alloc.map(([cls, v]) => (
              <li key={cls}>
                <div className="flex justify-between"><span>{ASSET_CLASSES.find((c) => c.value === cls)?.label ?? cls}</span><span className="font-medium">{pct(v / total)}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-teal" style={{ width: `${(v / total) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Chip tone={stale.length ? "med" : "high"}>Confidence: {stale.length ? "Medium" : "High"}</Chip>
        <span>{stale.length ? `${stale.length} value${stale.length > 1 ? "s are" : " is"} out of date. Refresh in Holdings.` : "All values are recent."}</span>
      </div>
    </div>
  );
}

function Landing() {
  return (
    <div className="space-y-8 pt-4">
      <section>
        <h1 className="num text-4xl leading-tight md:text-5xl">Under fifteen minutes a week. Still in control.</h1>
        <p className="mt-4 text-lg text-muted">
          Add what you own and owe, set the targets you are chasing, and Steady shows where you stand, what each goal needs every month, and the one thing worth doing next.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/sign-up" className={btnCls}>Create your account</Link>
          <Link href="/demo" className={btnGhost}>See a demo</Link>
        </div>
      </section>
      <ul className="grid gap-3 sm:grid-cols-2">
        {[
          ["One honest picture", "Every asset and loan, with a reported and a cautious net worth side by side."],
          ["Built around your targets", "Home, education, independence. Each gets a monthly number and a range, never a promise."],
          ["Quiet by default", "One clear next step. A daily digest of what moved, with sources and honest labels."],
          ["You stay in charge", "Steady never holds or moves your money. Every number shows its working."],
        ].map(([t, d]) => <li key={t}><Card><h2 className="num text-lg">{t}</h2><p className="mt-1 text-sm text-muted">{d}</p></Card></li>)}
      </ul>
    </div>
  );
}
