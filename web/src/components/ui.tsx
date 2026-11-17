"use client";
import { useId, useState, type ReactNode } from "react";
import { Check, TrendingUp, Gauge, AlertTriangle, ChevronDown } from "lucide-react";
import type { Status } from "@/lib/data";

const STATUS: Record<Status, { fg: string; bg: string; Icon: typeof Check }> = {
  Funded: { fg: "text-funded", bg: "bg-[var(--funded-light)]", Icon: Check },
  "On track": { fg: "text-ontrack", bg: "bg-[var(--ontrack-light)]", Icon: TrendingUp },
  Stretch: { fg: "text-stretch", bg: "bg-[var(--stretch-light)]", Icon: Gauge },
  "Not feasible": { fg: "text-notfeasible", bg: "bg-[var(--notfeasible-light)]", Icon: AlertTriangle },
};
const BAR: Record<Status, string> = {
  Funded: "bg-funded", "On track": "bg-ontrack", Stretch: "bg-stretch", "Not feasible": "bg-notfeasible",
};

export function StatusChip({ status }: { status: Status }) {
  const { fg, bg, Icon } = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${fg} ${bg}`}>
      <Icon size={13} strokeWidth={2} aria-hidden /> {status}
    </span>
  );
}

export function Progress({ value, status, label }: { value: number; status: Status; label: string }) {
  const w = Math.max(2, Math.min(100, Math.round(value * 100)));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={w} aria-valuemin={0} aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-full bg-line">
      <div className={`bar-fill h-full rounded-full ${BAR[status]}`} style={{ width: `${w}%` }} />
    </div>
  );
}

export function Chip({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "high" | "med" | "low" | "info" }) {
  const tones = {
    muted: "bg-line text-muted",
    high: "bg-[var(--funded-light)] text-funded",
    med: "bg-[var(--stretch-light)] text-stretch",
    low: "bg-[var(--notfeasible-light)] text-notfeasible",
    info: "bg-[var(--ontrack-light)] text-ontrack",
  };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Card({ children, className = "", as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" }) {
  return <Tag className={`rounded-[14px] border border-line bg-surface p-5 ${className}`}>{children}</Tag>;
}

/** Why (tap 1) then Working (tap 2): the blueprint's four layers, below Glance and Brief. */
export function Layers({ why, working }: { why: ReactNode; working: ReactNode }) {
  const [open, setOpen] = useState<0 | 1 | 2>(0);
  const id = useId();
  return (
    <div className="mt-3 text-sm">
      <div className="flex gap-4">
        <button className="inline-flex min-h-11 items-center gap-1 font-medium text-teal" aria-expanded={open >= 1}
          aria-controls={`${id}-why`} onClick={() => setOpen(open >= 1 ? 0 : 1)}>
          Why <ChevronDown size={16} className={open >= 1 ? "rotate-180" : ""} aria-hidden />
        </button>
        {open >= 1 && (
          <button className="inline-flex min-h-11 items-center gap-1 font-medium text-muted" aria-expanded={open === 2}
            aria-controls={`${id}-work`} onClick={() => setOpen(open === 2 ? 1 : 2)}>
            Show working <ChevronDown size={16} className={open === 2 ? "rotate-180" : ""} aria-hidden />
          </button>
        )}
      </div>
      {open >= 1 && <div id={`${id}-why`} className="mt-1 rounded-lg bg-teal-light/60 p-3 text-ink">{why}</div>}
      {open === 2 && (
        <div id={`${id}-work`} className="mt-2 rounded-lg border border-line p-3 font-mono text-xs leading-relaxed text-muted">{working}</div>
      )}
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="mb-5">
      <h1 className="num text-[28px] leading-tight text-ink md:text-4xl">{title}</h1>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </header>
  );
}

export function Illustrative() {
  return (
    <p className="mt-6 text-center text-xs text-muted">
      Illustrative persona and numbers, computed by the Steady engine. Not financial, tax or legal advice.
    </p>
  );
}

export const inputCls = "min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base outline-none focus:border-teal";
export const btnCls = "inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 text-sm font-semibold text-white hover:bg-teal-dark";
export const btnGhost = "inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:bg-teal-light";

export function Field({ label, name, hint, ...rest }: { label: string; name: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <input name={name} className={inputCls} {...rest} />
      {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
