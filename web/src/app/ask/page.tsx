"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { snapshot, inr, rupeeExact, pct } from "@/lib/data";
import { Chip, Layers, PageTitle, Illustrative } from "@/components/ui";

type Answer = { headline: string; reason: string; action: string; working: string };
const g = (k: string) => snapshot.goals.find((x) => x.key === k)!;
const nw = snapshot.net_worth;

const QA: { q: string; keys: string[]; a: () => Answer }[] = [
  { q: "Am I on track?", keys: ["track", "goal"], a: () => ({
    headline: "Three of five goals are on track or funded.",
    reason: `Independence at 50 is not feasible as set: it needs ${inr(g("fi").monthly_needed)} a month and you invest ${inr(g("fi").monthly_invested)}.`,
    action: "Open Targets and look at the levers for independence.",
    working: `statuses: ${snapshot.goals.map((x) => `${x.label}=${x.status}`).join(", ")}` }) },
  { q: "What is my real net worth?", keys: ["net worth", "worth"], a: () => ({
    headline: `${inr(nw.reported)} reported, ${inr(nw.conservative)} cautious.`,
    reason: `The ${inr(nw.gap)} gap comes from the flat's 15% haircut and unvested ESOPs, which are left out.`,
    action: "Refresh the flat's value. It was last estimated in June.",
    working: `reported=${rupeeExact(nw.reported)} conservative=${rupeeExact(nw.conservative)} gap=${rupeeExact(nw.gap)}` }) },
  { q: "Should I sell after a 5% fall?", keys: ["sell", "fall", "panic", "crash"], a: () => ({
    headline: "Wait 24 hours before any sell.",
    reason: "Your longest goals are 16 to 20 years away. A fall you can sit through is part of the plan you set.",
    action: "Write one line on why you want to sell, then look again tomorrow.",
    working: "rule: cooling-off 24h for market-driven sells (guardrail 4). No prediction made." }) },
  { q: "Can I afford a bigger home?", keys: ["afford", "bigger", "flat", "home"], a: () => ({
    headline: `Your current home goal is ${g("home").status.toLowerCase()}.`,
    reason: `It needs ${rupeeExact(g("home").monthly_needed)} a month and you invest ${rupeeExact(g("home").monthly_invested)}. A bigger home raises both the price and the monthly figure.`,
    action: "Tell me the area and city, and I will run it. I will ask two questions first.",
    working: `home: future price ${rupeeExact(g("home").detail.future_price as number)}, down payment ${rupeeExact(g("home").detail.down_payment as number)}` }) },
  { q: "How much of my US limit is used?", keys: ["lrs", "us ", "foreign", "tcs", "limit"], a: () => ({
    headline: `${pct(snapshot.lrs.pct_used, 1)} of the $250,000 limit is used.`,
    reason: `Tax collected at source so far is ${rupeeExact(snapshot.lrs.tcs_inr)}.`,
    action: "Nothing to do. Confirm thresholds with your bank and a CA before sending more.",
    working: `used=$${snapshot.lrs.used_usd} remaining=$${snapshot.lrs.remaining_usd} rules_as_of=${snapshot.lrs.rules_as_of}` }) },
];

const fallback = (): Answer => ({
  headline: "I don't know that one yet.",
  reason: "This prototype answers a few money questions from your computed numbers. It never guesses a figure.",
  action: "Try one of the suggestions, or ask a CA or SEBI-registered adviser for tax and legal questions.",
  working: "no tool result matched this question; refusing to answer without tool data.",
});

export default function Ask() {
  const [log, setLog] = useState<{ q: string; a: Answer }[]>([]);
  const [text, setText] = useState("");
  const ask = (q: string) => {
    const t = q.trim();
    if (!t) return;
    const hit = QA.find((x) => x.q === t) ?? QA.find((x) => x.keys.some((k) => t.toLowerCase().includes(k)));
    setLog((l) => [...l, { q: t, a: hit ? hit.a() : fallback() }]);
    setText("");
  };
  return (
    <div>
      <PageTitle title="Ask" sub="Ask in your own words. Answers come from your numbers, with the working one tap away." />
      <p className="mb-3 rounded-lg bg-[var(--ontrack-light)] p-3 text-sm text-ontrack">
        Prototype: answers are scripted from the engine&apos;s snapshot. The live model comes in Phase 1.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {QA.map((x) => (
          <button key={x.q} onClick={() => ask(x.q)} className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-medium text-teal hover:bg-teal-light">
            {x.q}
          </button>
        ))}
      </div>
      <div className="space-y-4" aria-live="polite">
        {log.map((m, i) => (
          <div key={i} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-teal px-4 py-2 text-white">{m.q}</p>
            <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-line bg-surface p-4">
              <p className="num text-lg leading-snug">{m.a.headline}</p>
              <p className="mt-1">{m.a.reason}</p>
              <p className="mt-2 font-medium text-teal">{m.a.action}</p>
              <div className="mt-2"><Chip tone="high">Confidence: High</Chip></div>
              <Layers why={<>Every number comes from a tool result, not model memory.</>} working={m.a.working} />
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="mt-5 flex gap-2">
        <label htmlFor="q" className="sr-only">Ask about your money</label>
        <input id="q" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about your money"
          className="min-h-11 flex-1 rounded-full border border-line bg-surface px-4 text-base outline-none focus:border-teal" />
        <button type="submit" aria-label="Send" className="grid min-h-11 min-w-11 place-items-center rounded-full bg-teal text-white">
          <Send size={18} aria-hidden />
        </button>
      </form>
      <Illustrative />
    </div>
  );
}
