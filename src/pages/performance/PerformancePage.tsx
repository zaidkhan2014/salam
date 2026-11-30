import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { AdminSalesAgentPerformance, AdminSalesStatus } from '@/api/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminPerformanceAgents, useAdminPerformanceSummary } from '@/hooks/api/useAdminPerformance'
import { cn } from '@/lib/cn'
import { ADMIN_SALES_STATUSES } from '@/pages/sales/salesConstants'
import { formatDate, formatDateTime, formatNumber, formatPercent, SALES_TIME_ZONE } from '@/utils/format'
import { formatMetricTitle } from '@/utils/metricLabels'

type DatePreset = 'today' | 'yesterday' | 'last7' | 'last30' | 'custom'
type SortKey = 'claimedCount' | 'callsCount' | 'convertedCount' | 'interestedCount' | 'assignedLeads'

const PRESETS: Array<{ id: DatePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'custom', label: 'Custom' },
]

const SORT_OPTIONS: Array<{ id: SortKey; label: string }> = [
  { id: 'claimedCount', label: 'Claimed' },
  { id: 'callsCount', label: 'Calls' },
  { id: 'interestedCount', label: 'Interested' },
  { id: 'convertedCount', label: 'Converted' },
  { id: 'assignedLeads', label: 'Assigned' },
]

function istToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SALES_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function addIstDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const utc = Date.UTC(y, m - 1, d) + days * 86_400_000
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(utc))
}

function rangeForPreset(preset: DatePreset): { from: string; to: string } {
  const today = istToday()
  switch (preset) {
    case 'today':
      return { from: today, to: today }
    case 'yesterday': {
      const y = addIstDays(today, -1)
      return { from: y, to: y }
    }
    case 'last7':
      return { from: addIstDays(today, -6), to: today }
    case 'last30':
      return { from: addIstDays(today, -29), to: today }
    case 'custom':
      return { from: today, to: today }
  }
}

function formatWindowLabel(from: string, to: string) {
  if (from === to) {
    return `IST · ${formatDate(from)}`
  }
  return `IST · ${formatDate(from)} → ${formatDate(to)}`
}

function statusLabel(status: AdminSalesStatus) {
  return status.replace(/_/g, ' ').toLowerCase()
}

function MetricTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

export default function PerformancePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedEmployeeId = searchParams.get('employeeId') ?? ''

  const [preset, setPreset] = useState<DatePreset>('last7')
  const initialRange = rangeForPreset('last7')
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [sortKey, setSortKey] = useState<SortKey>('claimedCount')
  const [hideIdle, setHideIdle] = useState(true)

  const filters = useMemo(() => ({ from, to, scope: 'all' as const }), [from, to])
  const agentsQuery = useAdminPerformanceAgents(filters)
  const summaryQuery = useAdminPerformanceSummary(filters)

  const allItems = useMemo(() => agentsQuery.data?.items ?? [], [agentsQuery.data?.items])
  const visible = useMemo(() => {
    let rows = allItems
    if (hideIdle) {
      rows = rows.filter((item) => item.assignedLeads > 0 || item.lastActivityAt != null)
    }
    return [...rows].sort((a, b) => {
      const diff = (b[sortKey] ?? 0) - (a[sortKey] ?? 0)
      return diff !== 0 ? diff : a.employeeId.localeCompare(b.employeeId)
    })
  }, [allItems, hideIdle, sortKey])

  const selected = useMemo(
    () => (selectedEmployeeId ? allItems.find((item) => item.employeeId === selectedEmployeeId) : undefined),
    [allItems, selectedEmployeeId],
  )

  const summaryHighlightKeys = [
    'performance_assigned_total',
    'performance_live_pipeline',
    'performance_converted',
    'performance_interested',
    'performance_follow_up_due_today',
    'performance_follow_up_overdue',
  ]

  function applyPreset(next: DatePreset) {
    setPreset(next)
    if (next === 'custom') return
    const range = rangeForPreset(next)
    setFrom(range.from)
    setTo(range.to)
  }

  function selectEmployee(employeeId: string) {
    const next = new URLSearchParams(searchParams)
    if (!employeeId || employeeId === selectedEmployeeId) {
      next.delete('employeeId')
    } else {
      next.set('employeeId', employeeId)
    }
    setSearchParams(next, { replace: true })
  }

  return (
    <section className="min-w-0 space-y-5">
      <PageHeader
        title="Performance"
        description="Monitor every employee's CRM work for an IST day or date range — claims, calls, conversions, and current pipeline."
      />

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applyPreset(item.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm transition',
                  preset === item.id
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          {preset === 'custom' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium">From (IST)</span>
                <Input
                  type="date"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value)
                    setPreset('custom')
                  }}
                />
              </label>
              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium">To (IST)</span>
                <Input
                  type="date"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value)
                    setPreset('custom')
                  }}
                />
              </label>
            </div>
          ) : null}
          <p className="text-sm text-slate-500">{formatWindowLabel(from, to)}</p>
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-800">Team snapshot</h3>
        <p className="mb-3 text-xs text-slate-500">
          Pipeline and follow-up cards are current state. Activity totals below use the selected window.
        </p>
        <QueryFeedback
          loading={false}
          error={summaryQuery.error}
          onRetry={() => void summaryQuery.refetch()}
        />
        {summaryQuery.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={`sum-${i}`} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : null}
        {summaryQuery.data?.metrics?.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {summaryQuery.data.metrics
              .filter((metric) => summaryHighlightKeys.includes(metric.key))
              .map((metric) => (
                <MetricTile
                  key={metric.key}
                  label={formatMetricTitle(metric.key)}
                  value={formatNumber(metric.total)}
                />
              ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Employee leaderboard</h3>
          <p className="text-xs text-slate-500">Click a row to open that employee&apos;s detail panel.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span>Sort by</span>
            <select
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={hideIdle} onChange={(e) => setHideIdle(e.target.checked)} />
            Hide idle staff
          </label>
        </div>
      </div>

      <QueryFeedback loading={false} error={agentsQuery.error} onRetry={() => void agentsQuery.refetch()} />
      {agentsQuery.isLoading ? <Skeleton className="h-64 w-full rounded-xl" /> : null}
      {!agentsQuery.isLoading && !agentsQuery.error && !visible.length ? (
        <EmptyState title="No employee activity in this window." subtitle="Try another day or range." />
      ) : null}

      {visible.length ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Card>
            <CardContent className="divide-y divide-slate-100 p-0">
              {visible.map((row, index) => (
                <button
                  key={row.employeeId}
                  type="button"
                  onClick={() => selectEmployee(row.employeeId)}
                  className={cn(
                    'flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50',
                    selectedEmployeeId === row.employeeId && 'bg-slate-100',
                    row.staffStatus === 'DISABLED' && 'opacity-60',
                  )}
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900">{row.name ?? row.employeeId}</p>
                        <p className="text-xs text-slate-500">
                          {row.employeeId}
                          {row.role ? ` · ${row.role.replace(/_/g, ' ').toLowerCase()}` : ''}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">{formatDateTime(row.lastActivityAt)}</p>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <MiniStat label="Claimed" value={row.claimedCount} />
                      <MiniStat label="Calls" value={row.callsCount} />
                      <MiniStat label="Interested" value={row.interestedCount} />
                      <MiniStat label="Converted" value={row.convertedCount} />
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          <div className="min-w-0">
            {selected ? (
              <EmployeeDetail employee={selected} onClear={() => selectEmployee('')} />
            ) : (
              <Card>
                <CardContent className="p-6 text-sm text-slate-500">
                  Select an employee from the leaderboard to see activity in this window and their current pipeline.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ) : null}
    </section>
  )
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-50 px-2 py-1.5">
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-900">{formatNumber(value)}</p>
    </div>
  )
}

function EmployeeDetail({
  employee,
  onClear,
}: {
  employee: AdminSalesAgentPerformance
  onClear: () => void
}) {
  return (
    <div className="space-y-3">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-2">
          <div>
            <CardTitle className="text-base text-slate-900">{employee.name ?? employee.employeeId}</CardTitle>
            <p className="text-xs text-slate-500">
              {employee.employeeId}
              {employee.role ? ` · ${employee.role.replace(/_/g, ' ').toLowerCase()}` : ''}
            </p>
          </div>
          <button type="button" className="text-xs text-slate-500 hover:text-slate-800" onClick={onClear}>
            Clear
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">In selected window</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <MetricTile label="Claimed" value={formatNumber(employee.claimedCount)} />
              <MetricTile label="Calls" value={formatNumber(employee.callsCount)} />
              <MetricTile label="Interested" value={formatNumber(employee.interestedCount)} />
              <MetricTile label="Converted" value={formatNumber(employee.convertedCount)} />
              <MetricTile label="Notes" value={formatNumber(employee.notesAdded)} />
              <MetricTile label="Comms" value={formatNumber(employee.communicationsLogged)} />
              <MetricTile label="Follow-ups set" value={formatNumber(employee.followUpsSet)} />
              <MetricTile label="Released" value={formatNumber(employee.releasedCount)} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Current pipeline</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <MetricTile label="Assigned" value={formatNumber(employee.assignedLeads)} />
              <MetricTile label="Live pipeline" value={formatNumber(employee.livePipelineCount)} />
              <MetricTile label="Conversion rate" value={formatPercent(employee.conversionRate)} />
              <MetricTile
                label="Avg min to 1st call"
                value={employee.avgMinutesToFirstCall != null ? formatNumber(employee.avgMinutesToFirstCall) : '--'}
              />
              <MetricTile label="Due today" value={formatNumber(employee.dueTodayFollowUps)} hint="IST" />
              <MetricTile label="Overdue" value={formatNumber(employee.overdueFollowUps)} hint="IST" />
              <MetricTile label="Next 7 days" value={formatNumber(employee.upcomingFollowUps)} hint="IST" />
              <MetricTile label="Last activity" value={formatDateTime(employee.lastActivityAt)} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Status breakdown</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ADMIN_SALES_STATUSES.map((status) => (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
                >
                  <span className="capitalize text-slate-600">{statusLabel(status)}</span>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(employee.statusCounts[status] ?? 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
