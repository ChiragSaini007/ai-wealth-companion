import { Trash2 } from "lucide-react";
import { ASSET_CLASSES, netWorth } from "@/lib/engine";
import { inr, rupeeExact } from "@/lib/data";
import { loadAll, requireUserId } from "@/lib/user";
import { addHolding, addLiability, deleteHolding, deleteLiability, deleteMyData, updateHoldingValue } from "@/app/actions";
import { Card, Chip, Field, PageTitle, btnCls, btnGhost, inputCls } from "@/components/ui";

const tagTone = { Live: "high", Statement: "info", Estimated: "med", "User-entered": "muted" } as const;

export default async function Holdings() {
  const userId = await requireUserId();
  const { holdings, liabilities, goals } = await loadAll(userId);
  const nw = netWorth(holdings, liabilities);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <PageTitle title="Holdings" sub="Everything you own and owe. Update values when you check statements." />
      <div className="grid grid-cols-2 gap-3">
        <Card><p className="text-sm text-muted">Reported</p><p className="num text-3xl">{inr(nw.reported)}</p></Card>
        <Card><p className="text-sm text-muted">Cautious</p><p className="num text-3xl">{inr(nw.conservative)}</p></Card>
      </div>

      <Card>
        <h2 className="num mb-2 text-xl">What you own</h2>
        {holdings.length === 0 && <p className="text-sm text-muted">Nothing yet. Add your first holding below.</p>}
        <ul className="divide-y divide-line">
          {holdings.map((h) => (
            <li key={h.id} className="py-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{h.name}</span><span className="font-semibold">{inr(h.value, { compact: true })}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                <Chip tone={tagTone[h.tag as keyof typeof tagTone] ?? "muted"}>{h.tag}</Chip>
                <span>{ASSET_CLASSES.find((c) => c.value === h.asset_class)?.label}</span><span>as of {h.as_of}</span>
                {h.goal_id && <span>→ {goals.find((g) => g.id === h.goal_id)?.label}</span>}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <form action={updateHoldingValue} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={h.id} />
                  <label className="sr-only" htmlFor={`v${h.id}`}>New value for {h.name}</label>
                  <input id={`v${h.id}`} name="value" inputMode="numeric" defaultValue={Math.round(h.value)} className={`${inputCls} !w-36`} />
                  <button className={btnGhost}>Update</button>
                </form>
                <form action={deleteHolding}>
                  <input type="hidden" name="id" value={h.id} />
                  <button aria-label={`Delete ${h.name}`} className="grid min-h-11 min-w-11 place-items-center rounded-full text-muted hover:text-notfeasible"><Trash2 size={18} aria-hidden /></button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <details className="rounded-[14px] border border-line bg-surface p-5" open={holdings.length === 0}>
        <summary className="num min-h-11 cursor-pointer text-xl">Add a holding</summary>
        <form action={addHolding} className="mt-3 space-y-3">
          <Field label="Name" name="name" required placeholder="e.g. HDFC Flexi Cap fund" maxLength={80} />
          <label className="block text-sm"><span className="mb-1 block font-medium">Type</span>
            <select name="asset_class" className={inputCls} required>{ASSET_CLASSES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
          <Field label="Current value (₹)" name="value" inputMode="numeric" required placeholder="500000" />
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm"><span className="mb-1 block font-medium">Where from</span>
              <select name="tag" className={inputCls}><option>Statement</option><option>Estimated</option><option>User-entered</option></select></label>
            <Field label="Value as of" name="as_of" type="date" defaultValue={today} max={today} />
          </div>
          {goals.length > 0 && (
            <label className="block text-sm"><span className="mb-1 block font-medium">Earmarked for a target (optional)</span>
              <select name="goal_id" className={inputCls}><option value="">None</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
          )}
          <p className="text-xs text-muted">Use Estimated for property, gold jewellery and ESOPs. They are marked down in the cautious view where it applies.</p>
          <button className={btnCls}>Add holding</button>
        </form>
      </details>

      <Card>
        <h2 className="num mb-2 text-xl">What you owe</h2>
        <ul className="divide-y divide-line">
          {liabilities.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-2 py-2">
              <span>{l.name}</span>
              <span className="flex items-center gap-1 font-semibold text-notfeasible">−{rupeeExact(l.outstanding)}
                <form action={deleteLiability}><input type="hidden" name="id" value={l.id} />
                  <button aria-label={`Delete ${l.name}`} className="grid min-h-11 min-w-11 place-items-center text-muted"><Trash2 size={18} aria-hidden /></button></form></span>
            </li>
          ))}
        </ul>
        <form action={addLiability} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Loan or card" name="name" required placeholder="Home loan" />
          <Field label="Outstanding (₹)" name="outstanding" inputMode="numeric" required />
          <button className={btnCls}>Add</button>
        </form>
      </Card>

      <details className="rounded-[14px] border border-line p-5 text-sm">
        <summary className="min-h-11 cursor-pointer font-medium text-muted">Delete all my data</summary>
        <p className="mt-2 text-muted">This permanently removes your holdings, loans, targets and history from Steady. It cannot be undone.</p>
        <form action={deleteMyData} className="mt-3"><button className="inline-flex min-h-11 items-center rounded-full bg-notfeasible px-5 text-sm font-semibold text-white">Delete everything</button></form>
      </details>
    </div>
  );
}
