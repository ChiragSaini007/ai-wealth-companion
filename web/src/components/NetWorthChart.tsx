import { inr } from "@/lib/data";

export function NetWorthChart({ points }: { points: { day: string; reported: number; conservative: number }[] }) {
  if (points.length < 2) {
    return <p className="mt-3 text-sm text-muted">Tracking starts today. Update a value on a later day and your net worth line appears here.</p>;
  }
  const W = 320, H = 90, P = 6;
  const all = points.flatMap((p) => [p.reported, p.conservative]);
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P);
  const y = (v: number) => H - P - ((v - lo) / (hi - lo || 1)) * (H - 2 * P);
  const line = (k: "reported" | "conservative") => points.map((p, i) => `${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(" ");
  const first = points[0], last = points[points.length - 1];
  return (
    <figure className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" className="w-full"
        aria-label={`Net worth from ${inr(first.reported)} on ${first.day} to ${inr(last.reported)} on ${last.day}`}>
        <polyline points={line("conservative")} fill="none" stroke="var(--clay)" strokeWidth="1.5" strokeDasharray="4 3" />
        <polyline points={line("reported")} fill="none" stroke="var(--teal)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <figcaption className="mt-1 flex justify-between text-xs text-muted">
        <span>{first.day}</span><span><span style={{ color: "var(--teal)" }}>━</span> Reported <span style={{ color: "var(--clay)" }}>╌</span> Cautious</span><span>{last.day}</span>
      </figcaption>
    </figure>
  );
}
