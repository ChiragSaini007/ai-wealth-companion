import { ExternalLink } from "lucide-react";
import { ensureSchema, sql } from "@/lib/db";
import type { DigestItem, SourceStatus } from "@/lib/digest";
import { requireUserId } from "@/lib/user";
import { Card, Chip, Layers, PageTitle } from "@/components/ui";
import { RefreshButton } from "@/components/RefreshButton";

const tone = { Reported: "high", Coincident: "med", Unknown: "muted" } as const;

export default async function Digest() {
  await requireUserId();
  await ensureSchema();
  const row = (await sql`SELECT fetched_at, items, sources FROM digest_cache WHERE id = 1`)[0];
  const items = (row?.items ?? []) as DigestItem[];
  const sources = (row?.sources ?? []) as SourceStatus[];
  const fetched = row ? new Date(row.fetched_at) : null;

  return (
    <div className="space-y-4">
      <PageTitle title="Daily digest" sub="What moved and what regulators published. At most five items. It reports drivers; it never tells you to trade." />
      <RefreshButton />
      <p className="text-xs text-muted">
        {fetched ? `Last refreshed ${fetched.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST.` : "Not refreshed yet. Press Refresh digest."}
        {" "}Sources are public. Your holdings are never sent to any of them.
      </p>

      {fetched && items.length === 0 && <Card><p className="num text-lg">Nothing material today.</p><p className="mt-1 text-sm text-muted">No fresh item from the sources below matched the topics that move a household balance sheet.</p></Card>}

      {items.map((d, i) => (
        <Card as="article" key={i}>
          <div className="mb-1 flex items-center justify-between gap-2">
            <h2 className="num text-lg">{d.asset}</h2><Chip tone={tone[d.label]}>{d.label}</Chip>
          </div>
          <p className="font-medium">{d.headline}</p>
          {d.detail && <p className="mt-1 text-sm text-muted">{d.detail}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            {d.source} · {new Date(d.published).toLocaleDateString("en-IN", { dateStyle: "medium" })}
            {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-teal"><ExternalLink size={13} aria-hidden /> Source</a>}
          </p>
          <Layers
            why={<>{d.label === "Reported" ? "An official publisher states this directly." : d.label === "Coincident" ? "The timing fits, but no source names it as the cause." : "No source collected names a cause, so none is stated."}</>}
            working={<>label = {d.label}<br />source = {d.source}<br />published = {d.published}<br />rule: no causal claim without a source. Timing is not causation.</>}
          />
        </Card>
      ))}

      {sources.length > 0 && (
        <details className="text-sm"><summary className="min-h-11 cursor-pointer font-medium text-muted">Source status</summary>
          <ul className="mt-1 space-y-1 text-muted">{sources.map((s) => <li key={s.name}>{s.ok ? "✓" : "✗"} {s.name}{s.note ? ` (${s.note})` : ""}</li>)}</ul>
          <p className="mt-2 text-xs">If a source is unavailable, Steady says so rather than filling the gap from memory.</p></details>
      )}
    </div>
  );
}
