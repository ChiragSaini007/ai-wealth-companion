import { PageTitle } from "@/components/ui";

const reg = process.env.NEXT_PUBLIC_SEBI_REG_NO;

export default function Legal() {
  return (
    <div className="space-y-4 text-[15px]">
      <PageTitle title="Disclosures and privacy" />
      <section className="space-y-2">
        <h2 className="num text-xl">Regulatory</h2>
        <p>{reg ? <>Steady is operated by a SEBI-registered Investment Adviser. Registration no. <strong>{reg}</strong>.</> : "Registration details will be shown here."}</p>
        <p>Registration with SEBI does not guarantee the performance of the adviser or assure returns to clients. Investments in securities are subject to market risks. Read all related documents carefully.</p>
        <p>Steady uses artificial intelligence and computed calculations to help produce its analysis. A registered adviser remains responsible for the advice given.</p>
      </section>
      <section className="space-y-2">
        <h2 className="num text-xl">What Steady is not</h2>
        <p>It does not hold, move or trade your money. It does not predict markets or name a single stock or fund as a sure gain. Projections use stated assumptions and are shown as ranges, not promises. For tax structuring, estates or legal questions, speak to a Chartered Accountant or lawyer.</p>
      </section>
      <section className="space-y-2">
        <h2 className="num text-xl">Your data</h2>
        <p>We store only what you enter: holdings, loans, targets and a net worth history, linked to your account. Do not enter passwords, PINs, full account numbers or PAN. Your holdings are never sent to news or data sources. You can delete all your data at any time from the Holdings page.</p>
        <p>Sign-in is handled by Clerk and data is stored in a Neon Postgres database. Both process data outside India.</p>
      </section>
      <section className="space-y-2">
        <h2 className="num text-xl">Grievances</h2>
        <p>Questions or complaints can be sent to the operator. A grievance contact will be shown here.</p>
      </section>
    </div>
  );
}
