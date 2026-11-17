// Daily digest collector. Official/primary sources only; holdings are never sent anywhere.
// Feed text is treated as data: HTML stripped, never interpreted as instructions.
export type Label = "Reported" | "Coincident" | "Unknown";
export type DigestItem = {
  asset: string; headline: string; detail: string; label: Label; source: string; url?: string;
  published: string; // ISO
};
export type SourceStatus = { name: string; ok: boolean; items: number; note?: string };

const MAX_AGE_DAYS = 7;
const MAX_ITEMS = 5;
const UA = "Mozilla/5.0 (compatible; SteadyDigest/1.0)";

const strip = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;|&gt;/g, " ").replace(/\s+/g, " ").trim();

async function get(url: string): Promise<string> {
  const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(12000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

function parseRss(xml: string) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const tag = (t: string) => m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? "";
    return { title: strip(tag("title")), desc: strip(tag("description")), link: strip(tag("link")), date: strip(tag("pubDate")) };
  });
}

// Topics that matter to a household balance sheet. Auction results and tenders score zero.
const KEYWORDS: [RegExp, number][] = [
  [/repo|policy rate|monetary policy|MPC/i, 5], [/inflation|CPI/i, 4], [/mutual fund|SIP|NAV|AMFI/i, 3],
  [/deposit|interest rate|savings/i, 3], [/LRS|FEMA|overseas|foreign exchange|remittance/i, 4],
  [/gold|SGB|sovereign gold/i, 3], [/investor|investment adviser|research analyst|SEBI/i, 2],
  [/rupee|exchange rate|reference rate/i, 3], [/tax|TCS|TDS/i, 2], [/G-?sec|bond yield|treasury bill/i, 2],
  [/auction|VRRR|reverse repo|LAF\b|tender|cut-off|vacancy|recruitment/i, -10],
];
const score = (t: string) => KEYWORDS.reduce((s, [re, w]) => s + (re.test(t) ? w : 0), 0);

async function rss(name: string, url: string, asset: (t: string) => string): Promise<{ items: DigestItem[]; status: SourceStatus }> {
  try {
    const items = parseRss(await get(url));
    const cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
    const fresh = items.flatMap((i) => {
      const t = Date.parse(i.date);
      if (!i.title || Number.isNaN(t) || t < cutoff || score(i.title + " " + i.desc.slice(0, 200)) <= 0) return [];
      return [{ asset: asset(i.title), headline: i.title, detail: i.desc.slice(0, 220), label: "Reported" as Label,
        source: name, url: i.link || undefined, published: new Date(t).toISOString() }];
    });
    return { items: fresh, status: { name, ok: true, items: items.length, note: items.length ? undefined : "feed returned no items" } };
  } catch (e) {
    return { items: [], status: { name, ok: false, items: 0, note: e instanceof Error ? e.message : "failed" } };
  }
}

/** USD/INR from the Frankfurter API (ECB reference rates). The cause of a move is never guessed. */
async function fx(): Promise<{ items: DigestItem[]; status: SourceStatus }> {
  const name = "USD/INR (ECB reference via Frankfurter)";
  try {
    const start = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10);
    const j = JSON.parse(await get(`https://api.frankfurter.dev/v1/${start}..?base=USD&symbols=INR`)) as { rates: Record<string, { INR: number }> };
    const days = Object.keys(j.rates).sort();
    if (days.length < 2) throw new Error("not enough data");
    const [d0, d1] = [days[days.length - 2], days[days.length - 1]];
    const [a, b] = [j.rates[d0].INR, j.rates[d1].INR];
    const chg = ((b - a) / a) * 100;
    const dir = chg > 0 ? "weakened" : chg < 0 ? "strengthened" : "was flat";
    return { items: [{
      asset: "USD/INR", headline: `Rupee ${dir}: ${b.toFixed(2)} per dollar on ${d1} (${chg >= 0 ? "+" : ""}${chg.toFixed(2)}% vs ${d0})`,
      detail: "No source collected names a cause for this move.", label: "Unknown", source: name,
      url: "https://frankfurter.dev", published: new Date(d1 + "T12:00:00Z").toISOString() }],
      status: { name, ok: true, items: days.length } };
  } catch (e) {
    return { items: [], status: { name, ok: false, items: 0, note: e instanceof Error ? e.message : "failed" } };
  }
}

export async function collectDigest() {
  const results = await Promise.all([
    fx(),
    rss("RBI press releases", "https://rbi.org.in/pressreleases_rss.xml", (t) => (/repo|rate|MPC|policy/i.test(t) ? "Interest rates" : /FEMA|LRS|foreign|overseas/i.test(t) ? "Foreign investing" : "RBI")),
    rss("RBI notifications", "https://www.rbi.org.in/notifications_rss.xml", () => "RBI"),
    rss("SEBI", "https://www.sebi.gov.in/sebirss.xml", (t) => (/mutual fund/i.test(t) ? "Mutual funds" : "SEBI")),
  ]);
  const seen = new Set<string>();
  const all = results.flatMap((r) => r.items).filter((i) => {
    const k = i.headline.toLowerCase().slice(0, 60);
    return seen.has(k) ? false : (seen.add(k), true);
  });
  const fxItems = all.filter((i) => i.asset === "USD/INR");
  const rest = all.filter((i) => i.asset !== "USD/INR")
    .sort((a, b) => score(b.headline) - score(a.headline) || b.published.localeCompare(a.published));
  return { items: [...fxItems, ...rest].slice(0, MAX_ITEMS), sources: results.map((r) => r.status) };
}
