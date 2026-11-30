import { useMemo, useState, type ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import type {
  AdminSalesAgentPerformance,
  AdminSalesAgentPerformanceResponse,
  AdminSalesStatus,
  SalesAgentPerformanceFilters,
} from '@/api/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { ADMIN_SALES_STATUSES } from '@/pages/sales/salesConstants'
import { toUtcIso } from '@/utils/date'
import { formatDateTime, formatNumber, formatPercent } from '@/utils/format'

type CountKey = {
  [K in keyof AdminSalesAgentPerformance]: AdminSalesAgentPerformance[K] extends number ? K : never
}[keyof AdminSalesAgentPerformance]

interface Column {
  key: CountKey
  label: string
  title?: string
}

const COLUMNS: Column[] = [
  { key: 'assignedLeads', label: 'Assigned', title: 'Leads currently assigned' },
  { key: 'livePipelineCount', label: 'Live pipeline', title: 'Assigned minus converted / not interested' },
  { key: 'claimedCount', label: 'Claimed', title: 'Claims in range' },
  { key: 'callsCount', label: 'Calls', title: 'Status changes to already called / call not picked in range' },
  { key: 'interestedCount', label: 'Interested', title: 'Status changes to interested in range' },
  { key: 'convertedCount', label: 'Converted', title: 'Assigned leads converted in range' },
  { key: 'dueTodayFollowUps', label: 'Due today', title: 'Follow-ups due today (IST)' },
  { key: 'overdueFollowUps', label: 'Overdue', title: 'Follow-ups before today (IST)' },
  { key: 'upcomingFollowUps', label: 'Next 7d', title: 'Follow-ups in the next 7 IST days' },
  { key: 'notesAdded', label: 'Notes' },
  { key: 'statusChanges', label: 'Status changes' },
  { key: 'followUpsSet', label: 'F/U set' },
  { key: 'communicationsLogged', label: 'Comms', title: 'WhatsApp + other communications logged' },
  { key: 'releasedCount', label: 'Released' },
]

const ALL = ''

function sumBy(items: AdminSalesAgentPerformance[], key: CountKey) {
  return items.reduce((total, item) => total + (item[key] ?? 0), 0)
}

function statusLabel(status: AdminSalesStatus) {
  return status.replace(/_/g, ' ').toLowerCase()
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase text-slate-500">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  )
}

interface AgentPerformanceViewProps {
  title: string
  description: string
  subNav?: ReactNode
  usePerformance: (filters: SalesAgentPerformanceFilters) => UseQueryResult<AdminSalesAgentPerformanceResponse>
}

/**
 * Manager view of every employee's CRM metrics (scope=all). The employee filter narrows the table client-side
 * so switching employees does not refetch.
 */
export function AgentPerformanceView({ title, description, subNav, usePerformance }: AgentPerformanceViewProps) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [employeeId, setEmployeeId] = useState(ALL)
  const [hideIdle, setHideIdle] = useState(true)

  const filters = useMemo(
    () => ({ start: toUtcIso(start), end: toUtcIso(end), scope: 'all' as const }),
    [end, start],
  )
  const query = usePerformance(filters)

  const allItems = useMemo(() => query.data?.items ?? [], [query.data?.items])
  const visible = useMemo(() => {
    if (employeeId !== ALL) {
      return allItems.filter((item) => item.employeeId === employeeId)
    }
    if (!hideIdle) {
      return allItems
    }
    return allItems.filter((item) => item.assignedLeads > 0 || item.lastActivityAt != null)
  }, [allItems, employeeId, hideIdle])
  const selected = employeeId !== ALL ? visible[0] : undefined

  return (
    <section className="min-w-0 space-y-4">
      <PageHeader title={title} description={description} />
      {subNav}

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm text-slate-600">
          <span className="mb-1 block font-medium">Activity from (IST)</span>
          <Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="block text-sm text-slate-600">
          <span className="mb-1 block font-medium">Activity to (IST)</span>
          <Input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <label className="block text-sm text-slate-600">
          <span className="mb-1 block font-medium">Employee</span>
          <Select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} aria-label="Filter by employee">
            <option value={ALL}>All employees</option>
            {allItems.map((item) => (
              <option key={item.employeeId} value={item.employeeId}>
                {item.name ? `${item.name} (${item.employeeId})` : item.employeeId}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex items-end gap-2 pb-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={hideIdle}
            disabled={employeeId !== ALL}
            onChange={(e) => setHideIdle(e.target.checked)}
          />
          Hide staff with no leads or activity
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Claimed, calls, interested, converted, notes and other activity use the date range (all time when empty).
        Assigned, pipeline and follow-up counts are each employee&apos;s current snapshot; follow-up days are IST.
      </p>

      <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
      {query.isLoading ? <Skeleton className="h-40 w-full" /> : null}
      {!query.isLoading && !query.error && !visible.length ? <EmptyState title="No performance data." /> : null}

      {selected ? (
        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Metric label="Assigned" value={formatNumber(selected.assignedLeads)} />
            <Metric label="Live pipeline" value={formatNumber(selected.livePipelineCount)} />
            <Metric label="Converted (range)" value={formatNumber(selected.convertedCount)} />
            <Metric label="Conversion rate" value={formatPercent(selected.conversionRate)} />
            <Metric
              label="Avg min to 1st call"
              value={selected.avgMinutesToFirstCall != null ? formatNumber(selected.avgMinutesToFirstCall) : '--'}
            />
            <Metric label="Last activity" value={formatDateTime(selected.lastActivityAt)} />
          </div>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-slate-700">Pipeline by status</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {ADMIN_SALES_STATUSES.map((status) => (
                <div key={status} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="capitalize text-slate-600">{statusLabel(status)}</span>
                  <span className="font-semibold text-slate-900">{formatNumber(selected.statusCounts[status] ?? 0)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {visible.length ? (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Employee</th>
                  {COLUMNS.map((column) => (
                    <th key={column.key} className="whitespace-nowrap px-3 py-2" title={column.title}>
                      {column.label}
                    </th>
                  ))}
                  <th className="whitespace-nowrap px-3 py-2">Conv. rate</th>
                  <th className="whitespace-nowrap px-3 py-2">Avg min 1st call</th>
                  <th className="whitespace-nowrap px-3 py-2">Last activity</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr
                    key={row.employeeId}
                    className={cn(
                      'cursor-pointer border-t border-slate-100 hover:bg-slate-50',
                      row.staffStatus === 'DISABLED' && 'text-slate-400',
                    )}
                    onClick={() => setEmployeeId(row.employeeId)}
                  >
                    <td className="px-3 py-2">
                      <div className="font-medium">{row.name ?? row.employeeId}</div>
                      <div className="text-xs text-slate-500">
                        {row.employeeId}
                        {row.role ? ` · ${row.role.replace(/_/g, ' ').toLowerCase()}` : ''}
                        {row.staffStatus === 'DISABLED' ? ' · disabled' : ''}
                      </div>
                    </td>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className="px-3 py-2">
                        {formatNumber(row[column.key])}
                      </td>
                    ))}
                    <td className="px-3 py-2">{formatPercent(row.conversionRate)}</td>
                    <td className="px-3 py-2">
                      {row.avgMinutesToFirstCall != null ? formatNumber(row.avgMinutesToFirstCall) : '--'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{formatDateTime(row.lastActivityAt)}</td>
                  </tr>
                ))}
              </tbody>
              {visible.length > 1 ? (
                <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                  <tr>
                    <td className="px-3 py-2">Team total</td>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className="px-3 py-2">
                        {formatNumber(sumBy(visible, column.key))}
                      </td>
                    ))}
                    <td className="px-3 py-2" colSpan={3} />
                  </tr>
                </tfoot>
              ) : null}
            </table>
          </CardContent>
        </Card>
      ) : null}
    </section>
  )
}
