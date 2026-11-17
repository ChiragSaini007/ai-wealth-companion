import { Trash2 } from "lucide-react";
import { GOAL_KINDS } from "@/lib/engine";
import { inr, pct, rupeeExact } from "@/lib/data";
import { loadAll, requireUserId, viewGoals } from "@/lib/user";
import { addGoal, deleteGoal, updateGoalProgress } from "@/app/actions";
import { Card, Field, Layers, PageTitle, Progress, StatusChip, btnCls, btnGhost } from "@/components/ui";

export default async function Targets() {
  const userId = await requireUserId();
  const { profile, goals: rows } = await loadAll(userId);
  const goals = viewGoals(rows);
  const need = goals.reduce((s, g) => s + g.monthly, 0);
  const have = profile?.investable ?? 0;

  return (
    <div className="space-y-4">
      <PageTitle title="Targets" sub="What you are chasing, as a monthly number with a range." />
      {goals.length > 0 && (
        <Card>
          <p className="text-sm text-muted">All targets together need</p>
          <p className="num text-4xl">{inr(need)} <span className="text-lg text-muted">a month</span></p>
          <p className="mt-2">
            You plan to invest {inr(have)}.{" "}
            {need > have ? <>That is short by about <strong>{inr(need - have)}</strong> a month. Options: save more, delay a goal, shrink it, or accept a lower lifestyle target. Steady will not raise risk just to close a gap.</> : "You are covered."}
          </p>
        </Card>
      )}

      {goals.map((g) => (
        <Card as="article" key={g.id}>
          <div className="flex items-start justify-between gap-2">
            <div><h2 className="num text-xl">{g.label}</h2><p className="text-sm text-muted">In {g.years} {g.years === 1 ? "year" : "years"}</p></div>
            <StatusChip status={g.status} />
          </div>
          <p className="mt-3">
            {g.status === "Funded" ? "Already covered by what you have set aside." : <>Needs <strong>{rupeeExact(g.monthly)}</strong> a month. You invest {rupeeExact(g.monthly_invested)}.</>}
          </p>
          <div className="mt-3"><Progress value={g.pct} status={g.status} label={`${g.label} funded`} /></div>
          <p className="mt-1 text-xs text-muted">{pct(g.pct)} funded · target {inr(g.future)} in {g.years} yrs</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            {(["conservative", "base", "optimistic"] as const).map((k) => (
              <div key={k} className={`rounded-lg p-2 ${k === "base" ? "bg-teal-light/70" : "bg-paper"}`}>
                <div className="text-xs capitalize text-muted">{k}</div><div className="font-semibold">{inr(g.scenarios[k], { compact: true })}</div>
              </div>
            ))}
          </div>
          <Layers
            why={<>The cost grows with {pct(g.inflation, 1)} inflation and your money earns an assumed {pct(g.ret, 1)}. The range moves return by 2 points and inflation by 1.5 points. These are assumptions, not forecasts.</>}
            working={<>future = {rupeeExact(g.future)}<br />monthly = F·i / ((1+i)^n − 1), i = {pct(g.ret, 1)}/12, n = {Math.round(g.years * 12)}<br />funded = set-aside × (1+r)^years ÷ future = {pct(g.pct, 1)}</>}
          />
          <form action={updateGoalProgress} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="id" value={g.id} />
            <Field label="Set aside so far (₹)" name="current_amount" inputMode="numeric" defaultValue={Math.round(g.current_amount)} />
            <Field label="Investing per month (₹)" name="monthly_invested" inputMode="numeric" defaultValue={Math.round(g.monthly_invested)} />
            <button className={btnGhost}>Update</button>
          </form>
          <form action={deleteGoal} className="mt-1"><input type="hidden" name="id" value={g.id} />
            <button className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-notfeasible"><Trash2 size={16} aria-hidden /> Remove target</button></form>
        </Card>
      ))}

      <Card>
        <h2 className="num text-xl">Add a target</h2>
        <p className="mb-3 text-sm text-muted">Pick a type and enter today&apos;s costs. Steady adds inflation and shows the monthly amount.</p>
        <div className="space-y-2">
          {GOAL_KINDS.map((k) => (
            <details key={k.kind} className="rounded-lg border border-line p-3">
              <summary className="min-h-11 cursor-pointer py-2 font-medium">{k.label}</summary>
              <form action={addGoal} className="mt-2 space-y-3">
                <input type="hidden" name="kind" value={k.kind} />
                <Field label="Name (optional)" name="label" placeholder={k.label} maxLength={60} />
                <Field label="Years until you need it" name="years" inputMode="decimal" required placeholder="5" />
                {k.fields.map((f) => <Field key={f.key} label={f.label} name={`p_${f.key}`} inputMode="decimal" required={!f.optional} placeholder={f.placeholder} />)}
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Already set aside (₹)" name="current_amount" inputMode="numeric" placeholder="0" />
                  <Field label="Investing per month (₹)" name="monthly_invested" inputMode="numeric" placeholder="0" />
                </div>
                <button className={btnCls}>Add target</button>
              </form>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
}
