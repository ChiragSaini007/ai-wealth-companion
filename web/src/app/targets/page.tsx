import { snapshot, inr, rupeeExact, pct } from "@/lib/data";
import { Card, Layers, PageTitle, Progress, StatusChip, Illustrative } from "@/components/ui";

export default function Targets() {
  const { total_monthly_needed: need, investable_per_month: have, shortfall_per_month: short, levers } = snapshot;
  return (
    <div className="space-y-4">
      <PageTitle title="Targets" sub="What you are chasing, as a monthly number with a range." />

      <Card>
        <p className="text-sm text-muted">All goals together need</p>
        <p className="num text-4xl">{inr(need)} <span className="text-lg text-muted">a month</span></p>
        <p className="mt-2">
          You can invest {inr(have)}. {short > 0 ? <>That is short by about <strong>{inr(short)}</strong> a month, so Steady moves to the levers below instead of softening the number.</> : "You are covered."}
        </p>
      </Card>

      {snapshot.goals.map((g) => (
        <Card as="article" key={g.key}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="num text-xl">{g.label}</h2>
              <p className="text-sm text-muted">In {g.years} {g.years === 1 ? "year" : "years"}</p>
            </div>
            <StatusChip status={g.status} />
          </div>
          <p className="mt-3">
            {g.status === "Funded"
              ? <>Already covered. Keep it in liquid assets; no monthly top-up needed.</>
              : <>Needs <strong>{rupeeExact(g.monthly_needed)}</strong> a month. You invest {rupeeExact(g.monthly_invested)}.</>}
          </p>
          <div className="mt-3"><Progress value={g.pct_funded} status={g.status} label={`${g.label} funded`} /></div>
          <p className="mt-1 text-xs text-muted">{pct(g.pct_funded)} funded</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            {(["conservative", "base", "optimistic"] as const).map((k) => (
              <div key={k} className={`rounded-lg p-2 ${k === "base" ? "bg-teal-light/70" : "bg-paper"}`}>
                <div className="text-xs capitalize text-muted">{k}</div>
                <div className="font-semibold">{inr(g.scenarios[k], { compact: true })}</div>
              </div>
            ))}
          </div>
          <Layers
            why={<>The goal cost grows with {pct(g.inflation, 1)} inflation and your money earns an assumed {pct(g.return, 1)}. Ranges shift both by 1.5 and 2 points. These are assumptions you can change, not forecasts.</>}
            working={<>future = {rupeeExact(g.future_amount)}<br />monthly = F·i / ((1+i)^n − 1), i = {pct(g.return, 1)}/12, n = {g.years * 12}<br />
              scenarios: conservative {rupeeExact(g.scenarios.conservative)} · base {rupeeExact(g.scenarios.base)} · optimistic {rupeeExact(g.scenarios.optimistic)}</>}
          />
        </Card>
      ))}

      <Card>
        <h2 className="num text-xl">What moves independence most</h2>
        <dl className="mt-3 space-y-3 text-sm">
          <div><dt className="font-semibold">Withdrawal rate</dt>
            <dd className="text-muted">Corpus is {inr(levers.fi_corpus_by_withdrawal["0.04"])} at 4%, {inr(levers.fi_corpus_by_withdrawal["0.03"])} at 3%, {inr(levers.fi_corpus_by_withdrawal["0.025"])} at 2.5%.</dd></div>
          <div><dt className="font-semibold">Return assumption</dt>
            <dd className="text-muted">Needs {inr(levers.fi_monthly_by_return["0.08"])} a month at 8%, {inr(levers.fi_monthly_by_return["0.1"])} at 10%, {inr(levers.fi_monthly_by_return["0.12"])} at 12%.</dd></div>
          <div><dt className="font-semibold">Education inflation</dt>
            <dd className="text-muted">Education costs {inr(levers.education_cost_by_inflation["0.07"])} at 7%, {inr(levers.education_cost_by_inflation["0.09"])} at 9%, {inr(levers.education_cost_by_inflation["0.12"])} at 12%.</dd></div>
        </dl>
        <p className="mt-4 text-sm font-semibold">Levers when the plan is short</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>Save more: fastest and most certain.</li>
          <li>Delay a goal: each year lowers the monthly figure, but inflation keeps running.</li>
          <li>Change lifestyle tier or city: scales the independence number.</li>
          <li>Shrink the goal: smaller home, domestic education.</li>
          <li>Take more risk: stays inside your IPS cap, and Steady never raises risk just to close a gap.</li>
        </ul>
      </Card>
      <Illustrative />
    </div>
  );
}
