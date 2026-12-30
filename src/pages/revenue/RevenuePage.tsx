import { PageHeader } from '@/components/common/PageHeader'
import { DateGranularityControls } from '@/components/metrics/DateGranularityControls'
import { MetricsSection } from '@/components/metrics/MetricsSection'
import { CombinedRevenueSummaryCards } from '@/components/revenue/CombinedRevenueSummaryCards'
import { CombinedRevenueTrendChart } from '@/components/revenue/CombinedRevenueTrendChart'
import { PlanPopularitySection } from '@/components/revenue/PlanPopularitySection'
import { RazorpayRevenueSummaryCards } from '@/components/revenue/RazorpayRevenueSummaryCards'
import { SubscriptionRevenueSection } from '@/components/revenue/SubscriptionRevenueSection'
import {
  usePlanHoldersByPlan,
  usePlanPaidEventsByPlan,
  useRevenueMetrics,
  useSubscriptionRevenueBreakdown,
} from '@/hooks/api/useAdminAnalytics'
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters'
import type { AdminPaymentChannel } from '@/api/types'
import { useMemo, useState } from 'react'

export default function RevenuePage() {
  const { filters, setFilters } = useAnalyticsFilters()
  const [channel, setChannel] = useState<AdminPaymentChannel>('ALL')
  const query = useRevenueMetrics(filters)
  const storeIapQuery = useSubscriptionRevenueBreakdown(filters)
  const planFilters = useMemo(
    () => ({ start: filters.start, end: filters.end, granularity: filters.granularity, channel }),
    [filters.start, filters.end, filters.granularity, channel],
  )
  const holdersQuery = usePlanHoldersByPlan(planFilters)
  const paidEventsQuery = usePlanPaidEventsByPlan(planFilters)
  const razorpay = storeIapQuery.data?.razorpay
  const combined = storeIapQuery.data?.combined
  const series = storeIapQuery.data?.series ?? []

  return (
    <section className="space-y-4">
      <PageHeader title="Revenue" description="Subscription purchases and total revenue." />
      <p className="text-sm text-slate-600">
        Razorpay UPI alternative billing, store IAP (RevenueCat), and combined totals share the same
        date range. Store IAP cards stay App Store / Play Billing only; Razorpay is a separate
        channel (Play user-choice service fee is billed by Google separately).
      </p>
      <DateGranularityControls
        start={filters.start}
        end={filters.end}
        granularity={filters.granularity}
        onChange={setFilters}
      />

      {combined ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Combined</h2>
          <p className="text-sm text-slate-600">
            Store IAP (flat 15% net) plus Razorpay (net after gateway fee). Partner GST math on the
            store section is unchanged.
          </p>
          <CombinedRevenueSummaryCards data={combined} />
          <CombinedRevenueTrendChart series={series} />
        </div>
      ) : null}

      <div className="space-y-3 border-t border-slate-200 pt-6">
        <h2 className="text-lg font-semibold text-slate-900">Razorpay (UPI / alternative billing)</h2>
        <p className="text-sm text-slate-600">
          Successful charges from <code>subscription_razorpay_charges</code>. Purchase counts and
          integer INR are below; fee/net cards use the nested Razorpay channel on the breakdown API.
        </p>
        <MetricsSection query={query} />
        {razorpay ? <RazorpayRevenueSummaryCards data={razorpay} /> : null}
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Store IAP (RevenueCat)</h2>
          <p className="text-sm text-slate-600">
            New subscriptions vs renewals from RevenueCat. INR amounts use{' '}
            <code>priceInPurchasedCurrency</code> when currency is INR; non-INR purchases still count
            but add ₹0. Net applies a flat 15% store commission. Sandbox events are excluded.
          </p>
        </div>
        <SubscriptionRevenueSection query={storeIapQuery} />
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Plan popularity</h2>
          <p className="text-sm text-slate-600">
            Holders (who sits on which plan, incl. legacy) and paid events (new buys vs renewals) are
            different units — do not add them together. Default All includes store IAP and Razorpay.
            Charts emphasize initial purchases for acquisition ranking.
          </p>
        </div>
        <PlanPopularitySection
          holdersQuery={holdersQuery}
          paidEventsQuery={paidEventsQuery}
          channel={channel}
          onChannelChange={setChannel}
        />
      </div>
    </section>
  )
}
