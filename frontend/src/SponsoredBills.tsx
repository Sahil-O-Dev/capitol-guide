import { billLabel, billUrl } from './bills'
import { formatDate, joinDetails } from './format'
import { congressUrl } from './members'
import type { SponsoredBill } from './members'

function BillEntry({ bill }: { bill: SponsoredBill }) {
  const url = billUrl(bill)
  return (
    <li>
      <span className="period">{billLabel(bill)}</span>
      <div>
        <strong>{url ? <a href={url}>{bill.title}</a> : bill.title}</strong>
        <p>{joinDetails(`Introduced ${formatDate(bill.introducedDate)}`, bill.policyArea)}</p>
        {bill.latestAction && (
          <p>
            Latest action
            {bill.latestActionDate && ` (${formatDate(bill.latestActionDate)})`}: {bill.latestAction}
          </p>
        )}
      </div>
    </li>
  )
}

export default function SponsoredBills({
  bills,
  bioguideId,
}: {
  bills: SponsoredBill[]
  bioguideId: string
}) {
  return (
    <section>
      <h2>Recently sponsored bills</h2>
      {bills.length === 0 && <p>No sponsored bills are saved for this member.</p>}
      <ol className="history">
        {bills.map((bill) => (
          <BillEntry key={`${bill.congress}-${bill.billType}-${bill.billNumber}`} bill={bill} />
        ))}
      </ol>
      <a className="text-action" href={congressUrl(bioguideId)}>
        See all legislation on Congress.gov ↗
      </a>
    </section>
  )
}
