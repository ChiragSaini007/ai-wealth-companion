"use client";
import { useActionState } from "react";
import { updateHolding, type SaveState } from "@/app/actions";
import { ASSET_CLASSES } from "@/lib/engine";
import { btnCls, inputCls } from "@/components/ui";

type H = { id: number; name: string; asset_class: string; value: number; tag: string; as_of: string; goal_id: number | null };

export function EditHoldingForm({ h, goals, today }: { h: H; goals: { id: number; label: string }[]; today: string }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(updateHolding, null);
  return (
    <details className="mt-2 rounded-lg border border-line p-3">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-teal">Edit details</summary>
      <form action={action} className="mt-2 space-y-3">
        <input type="hidden" name="id" value={h.id} />
        <label className="block text-sm"><span className="mb-1 block font-medium">Name</span>
          <input name="name" defaultValue={h.name} required maxLength={80} className={inputCls} /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium">Type</span>
          <select name="asset_class" defaultValue={h.asset_class} className={inputCls}>
            {ASSET_CLASSES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
        <label className="block text-sm"><span className="mb-1 block font-medium">Current value (₹)</span>
          <input name="value" inputMode="numeric" defaultValue={Math.round(h.value)} required className={inputCls} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm"><span className="mb-1 block font-medium">Where from</span>
            <select name="tag" defaultValue={h.tag} className={inputCls}>
              <option>Statement</option><option>Estimated</option><option>User-entered</option></select></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">Value as of</span>
            <input name="as_of" type="date" defaultValue={h.as_of} max={today} className={inputCls} /></label>
        </div>
        {goals.length > 0 && (
          <label className="block text-sm"><span className="mb-1 block font-medium">Earmarked for a target</span>
            <select name="goal_id" defaultValue={h.goal_id ?? ""} className={inputCls}>
              <option value="">None</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
        )}
        <div className="flex items-center gap-3">
          <button className={btnCls} disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
          <span role="status" className={`text-sm ${state?.ok === false ? "text-notfeasible" : "text-funded"}`}>{state?.message}</span>
        </div>
      </form>
    </details>
  );
}
