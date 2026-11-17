import { redirect } from "next/navigation";
import { loadAll, requireUserId } from "@/lib/user";
import { saveOnboarding } from "@/app/actions";
import { Card, Field, PageTitle, btnCls } from "@/components/ui";

export default async function Onboarding() {
  const userId = await requireUserId();
  const { profile } = await loadAll(userId);
  if (profile?.consent_at) redirect("/holdings");
  return (
    <div>
      <PageTitle title="A few quick details" sub="Two minutes. You can change any of this later." />
      <form action={saveOnboarding} className="space-y-4">
        <Card className="space-y-4">
          <Field label="Typical monthly spend (₹)" name="monthly_spend" inputMode="numeric" required placeholder="150000" hint="Used for your safety net and idle-cash checks." />
          <Field label="Amount you can invest each month (₹)" name="investable" inputMode="numeric" required placeholder="200000" />
          <Field label="City (optional)" name="city" placeholder="Bengaluru" />
        </Card>
        <Card className="space-y-3 text-sm">
          <h2 className="num text-lg">Before you start</h2>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>Steady uses AI and computed calculations to analyse the figures you enter. Every number comes from code, with its working shown.</li>
            <li>It gives guidance, not guarantees. Returns are never promised, and markets can fall. Read the <a href="/legal" className="underline">disclosures</a>.</li>
            <li>It never holds, moves or trades your money. You place every transaction yourself.</li>
            <li>Do not enter passwords, PINs, full account numbers or PAN. Names and rough values are enough.</li>
            <li>You can delete all your data at any time from the Holdings page.</li>
          </ul>
          <label className="flex min-h-11 items-start gap-3">
            <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 accent-[var(--teal)]" />
            <span>I understand, and I consent to Steady storing and processing the details I enter in order to provide this service.</span>
          </label>
        </Card>
        <button className={btnCls}>Continue</button>
      </form>
    </div>
  );
}
