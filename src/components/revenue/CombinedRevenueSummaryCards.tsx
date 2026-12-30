import type { AdminCombinedRevenueTotals } from '@/api/types'
import { formatInr } from '@/components/revenue/subscriptionRevenueTransforms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCompactNumber } from '@/utils/format'

interface CombinedRevenueSummaryCardsProps {
  data: AdminCombinedRevenueTotals
}

export function CombinedRevenueSummaryCards({ data }: CombinedRevenueSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <Card>
        <CardHeader>
          <CardTitle>Combined new</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">
            {formatCompactNumber(data.newSubscriptionCount)}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Combined renewals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">
            {formatCompactNumber(data.renewalCount)}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Combined paid events</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">
            {formatCompactNumber(data.totalPaidEvents)}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Combined gross</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatInr(data.grossRevenue)}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Combined net</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatInr(data.netRevenue)}</p>
        </CardContent>
      </Card>
    </div>
  )
}
