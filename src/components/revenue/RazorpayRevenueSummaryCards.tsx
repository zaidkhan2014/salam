import type { AdminRazorpayRevenueChannel } from '@/api/types'
import { formatInr } from '@/components/revenue/subscriptionRevenueTransforms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCompactNumber } from '@/utils/format'

interface RazorpayRevenueSummaryCardsProps {
  data: AdminRazorpayRevenueChannel
}

export function RazorpayRevenueSummaryCards({ data }: RazorpayRevenueSummaryCardsProps) {
  const volumeCards = [
    { title: 'Razorpay new', value: formatCompactNumber(data.newSubscriptionCount) },
    { title: 'Razorpay renewals', value: formatCompactNumber(data.renewalCount) },
    { title: 'Plan changes', value: formatCompactNumber(data.replacementCount) },
  ]
  const moneyCards = [
    { title: 'Razorpay gross', value: formatInr(data.grossRevenue) },
    { title: 'Razorpay fee', value: formatInr(data.razorpayFee) },
    { title: 'Net after fee', value: formatInr(data.netAfterRazorpayFee) },
    { title: 'Amount ex-GST', value: formatInr(data.amountExGst) },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {volumeCards.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <CardTitle>{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
            </CardContent>
          </Card>
        ))}
        {moneyCards.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <CardTitle>{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      {data.methodBreakdown?.length ? (
        <ul className="flex flex-wrap gap-3 text-sm text-slate-600">
          {data.methodBreakdown.map((item) => (
            <li key={item.key}>
              <span className="font-medium text-slate-800">{item.key}</span> ·{' '}
              {formatCompactNumber(item.value)}
            </li>
          ))}
        </ul>
      ) : null}
      {data.feeMissingCount > 0 ? (
        <p className="text-xs text-slate-500">
          Fee missing on {formatCompactNumber(data.feeMissingCount)} charged payments (counted as ₹0
          fee).
        </p>
      ) : null}
      <p className="text-xs text-slate-500">
        Net is customer gross minus Razorpay gateway fee. Google Play user-choice service fee is
        billed separately and is not deducted here.
      </p>
    </div>
  )
}
