"use client";
import { useActionState } from "react";
import { updateHoldingValue, type SaveState } from "@/app/actions";
import { btnGhost, inputCls } from "@/components/ui";

export function UpdateValueForm({ id, name, value }: { id: number; name: string; value: number }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(updateHoldingValue, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`v${id}`}>New value for {name}</label>
      <input id={`v${id}`} name="value" inputMode="numeric" defaultValue={Math.round(value)} className={`${inputCls} !w-36`} />
      <button className={btnGhost} disabled={pending}>{pending ? "Saving…" : "Update"}</button>
      <span role="status" className={`text-sm ${state?.ok === false ? "text-notfeasible" : "text-funded"}`}>{state?.message}</span>
    </form>
  );
}
