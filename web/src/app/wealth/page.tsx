import { snapshot, inr, pct, rupeeExact } from "@/lib/data";
import { Card, Chip, Layers, PageTitle, Illustrative } from "@/components/ui";

const tagTone = { Live: "high", Statement: "info", Estimated: "med", "User-entered": "muted" } as const;
const classLabel: Record<string, string> = {
  equity: "Direct equity", mf: "Mutual funds", foreign: "Foreign stocks", fd: "Fixed deposits", gold: "Gold",
  epf: "EPF / PPF / NPS", property: "Property", esop_vested: "ESOPs (vested)", esop_unvested: "ESOPs (unvested)", cash: "Cash",
};

export default function Wealth() {
  const nw = snapshot.net_worth;
  const l = snapshot.lrs;
  const sorted = [...snapshot.holdings].sort((a, b) => b.value - a.value);
  return (
    <div className="space-y-4">
      <PageTitle title="Wealth" sub="Everything you own and owe, in two honest views." />
      <div className="grid grid-cols-2 gap-3">
        <Card><p className="text-sm text-muted">Reported</p><p className="num text-3xl">{inr(nw.reported)}</p><p className="text-xs text-muted">Stated values</p></Card>
        <Card><p className="text-sm text-muted">Cautious</p><p className="num text-3xl">{inr(nw.conservative)}</p><p className="text-xs text-muted">Gap {inr(nw.gap)}</p></Card>
      </div>

      <Card>
        <h2 className="num mb-3 text-xl">Where it sits</h2>
        <ul className="divide-y divide-line">
          {sorted.map((h) => (
            <li key={h.name} className="py-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{h.name}</span>
                <span className="font-semibold">{inr(h.value, { compact: true })}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                <Chip tone={tagTone[h.tag as keyof typeof tagTone]}>{h.tag}</Chip>
                <span>as of {h.as_of}</span>
                <span className="ml-auto">{pct(h.share, 0)} of assets</span>
              </div>
              {h.conservative !== h.value && (
                <p className="mt-1 text-xs text-muted">Counted at {inr(h.conservative, { compact: true })} in the cautious view.</p>
              )}
            </li>
          ))}
          <li className="flex justify-between py-3"><span className="font-medium">Home loan</span><span className="font-semibold text-notfeasible">−{inr(nw.liabilities, { compact: true })}</span></li>
        </ul>
        <Layers
          why={<>Estimated values (property, ESOPs, gold) carry their date and method and expire on a refresh date you set. The flat was last valued 20 Jun, so a refresh is due.</>}
          working={<>{sorted.map((h) => <span key={h.name}>{classLabel[h.class] ?? h.class}: {rupeeExact(h.value)} [{h.tag}]<br /></span>)}liabilities: {rupeeExact(nw.liabilities)}</>}
        />
      </Card>

      <Card>
        <h2 className="num text-xl">Foreign investing: LRS and tax</h2>
        <p className="mt-2 text-sm">Used <strong>${l.used_usd.toLocaleString("en-US")}</strong> of $250,000 this financial year ({pct(l.pct_used, 1)}). Headroom ${l.remaining_usd.toLocaleString("en-US")}.</p>
        <p className="mt-1 text-sm text-muted">Tax collected at source so far: {rupeeExact(l.tcs_inr)}. Claim it against your tax or as a refund.</p>
        <p className="mt-2 text-xs text-muted">Rules as researched {l.rules_as_of}. Confirm with your bank and a CA. Steady never starts a remittance.</p>
      </Card>
      <Illustrative />
    </div>
  );
}
