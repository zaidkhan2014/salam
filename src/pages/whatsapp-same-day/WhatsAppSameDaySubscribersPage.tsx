import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { UserLink } from '@/components/common/UserLink'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminWhatsAppSameDaySubscribers } from '@/hooks/api/useAdminFeed'
import { formatDateTime, formatNumber } from '@/utils/format'

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase tracking-wide text-slate-500">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  )
}

export default function WhatsAppSameDaySubscribersPage() {
  const query = useAdminWhatsAppSameDaySubscribers()
  const items = query.data?.items ?? []

  return (
    <section className="space-y-4">
      <PageHeader
        title="WhatsApp Same-Day Subscribers"
        description="Live Redis pulse: users with a WhatsApp interest slot today whose subscription startAt falls on that same IST day. Not durable attribution — keys expire ~24h."
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => void query.refetch()} disabled={query.isFetching}>
          {query.isFetching ? 'Refreshing…' : 'Refresh'}
        </Button>
      </div>

      <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : null}

      {!query.isLoading && query.data ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <MetricCard label="WhatsApp recipients" value={formatNumber(query.data.whatsappRecipients)} />
          <MetricCard label="Same-day subscribers" value={formatNumber(query.data.sameDaySubscribers)} />
        </div>
      ) : null}

      {!query.isLoading && !query.error && items.length === 0 ? (
        <EmptyState
          title="No same-day subscribers right now."
          subtitle="Either no live WhatsApp interest keys, or none subscribed on that IST day."
        />
      ) : null}

      {items.length ? (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-3 py-2">User</th>
                  <th className="whitespace-nowrap px-3 py-2">Interest date (IST)</th>
                  <th className="whitespace-nowrap px-3 py-2">Subscribed at</th>
                  <th className="px-3 py-2">Plan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={`${item.userId}-${item.interestDate}`} className="border-t border-slate-100">
                    <td className="px-3 py-2">
                      <UserLink userId={item.userId} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{item.interestDate}</td>
                    <td className="whitespace-nowrap px-3 py-2">{formatDateTime(item.subscribedAt)}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-900">{item.planName ?? '--'}</div>
                      <div className="text-xs text-slate-500">{item.planId ?? '--'}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}
    </section>
  )
}
