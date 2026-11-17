"use client";
import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { refreshDigest } from "@/app/actions";

export function RefreshButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={pending} onClick={() => start(async () => setMsg((await refreshDigest()).message))}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal px-5 text-sm font-semibold text-white disabled:opacity-60">
        <RefreshCw size={16} className={pending ? "animate-spin" : ""} aria-hidden />
        {pending ? "Refreshing…" : "Refresh digest"}
      </button>
      <span role="status" className="text-sm text-muted">{msg}</span>
    </div>
  );
}
