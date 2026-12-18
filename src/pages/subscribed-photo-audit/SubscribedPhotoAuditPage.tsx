import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { AccountStatus, AdminSubscribedPhotoAuditItem } from '@/api/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { UserLink } from '@/components/common/UserLink'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminSubscribedPhotoAudit, useBanUser } from '@/hooks/api/useAdminUsers'
import { routes } from '@/router/paths'
import { formatDateTime, formatNumber } from '@/utils/format'
import { cn } from '@/lib/cn'

const PAGE_SIZE_OPTIONS = [20, 50, 100] as const
const ACCOUNT_STATUS_OPTIONS: Array<{ value: '' | AccountStatus; label: string }> = [
  { value: '', label: 'Hide deleted (default)' },
  { value: 'ACTIVE', label: 'ACTIVE' },
  { value: 'BANNED', label: 'BANNED' },
  { value: 'DELETED', label: 'DELETED' },
]

type HasLiveSelfieFilter = '' | 'true' | 'false'

function PhotoPanel({ url, label }: { url: string | null | undefined; label: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" title="Open full size">
          <img
            src={url}
            alt={label}
            className="h-40 w-full rounded-lg border border-slate-200 object-cover"
            loading="lazy"
          />
        </a>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">
          No {label.toLowerCase()}
        </div>
      )}
    </div>
  )
}

function locationLabel(item: AdminSubscribedPhotoAuditItem) {
  const parts = [item.city, item.state, item.country].filter((part): part is string => Boolean(part?.trim()))
  return parts.length ? parts.join(', ') : '--'
}

export default function SubscribedPhotoAuditPage() {
  const [query, setQuery] = useState('')
  const [gender, setGender] = useState('')
  const [accountStatus, setAccountStatus] = useState<'' | AccountStatus>('')
  const [hasLiveSelfie, setHasLiveSelfie] = useState<HasLiveSelfieFilter>('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [actionMessage, setActionMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  )

  const filters = {
    query: query.trim() || undefined,
    gender: gender || undefined,
    accountStatus: accountStatus || undefined,
    hasLiveSelfie: hasLiveSelfie === '' ? undefined : hasLiveSelfie === 'true',
    page,
    size: pageSize,
  }

  const listQuery = useAdminSubscribedPhotoAudit(filters)
  const banMutation = useBanUser()

  const totalPages = useMemo(() => {
    const total = listQuery.data?.total ?? 0
    return Math.max(1, Math.ceil(total / pageSize))
  }, [listQuery.data?.total, pageSize])

  async function handleBan(item: AdminSubscribedPhotoAuditItem) {
    const label = item.fullName ?? item.memberId ?? item.userId
    if (!window.confirm(`Ban ${label}? This sets accountStatus to BANNED and revokes sessions.`)) {
      return
    }
    setActionMessage(null)
    try {
      const result = await banMutation.mutateAsync(item.userId)
      setActionMessage({
        tone: 'success',
        text: result.alreadyBanned
          ? `${label} was already banned`
          : `Banned ${label} (${result.previousAccountStatus ?? '--'} → ${result.accountStatus ?? 'BANNED'})`,
      })
      await listQuery.refetch()
    } catch (error) {
      setActionMessage({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Ban failed',
      })
    }
  }

  const items = listQuery.data?.items ?? []

  return (
    <section className="space-y-4">
      <PageHeader
        title="Subscribed Photo Audit"
        description="Side-by-side current main gallery photo vs live selfie for subscribed users (fraud review)."
      />

      <Card>
        <CardContent className="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="text-sm text-slate-600 xl:col-span-2">
            <span className="mb-1 block">Search</span>
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(0)
              }}
              placeholder="userId, memberId, phone, name"
              aria-label="Search subscribed photo audit"
            />
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block">Gender</span>
            <Select
              aria-label="Gender"
              value={gender}
              onChange={(event) => {
                setGender(event.target.value)
                setPage(0)
              }}
            >
              <option value="">Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block">Account status</span>
            <Select
              aria-label="Account status"
              value={accountStatus}
              onChange={(event) => {
                setAccountStatus(event.target.value as '' | AccountStatus)
                setPage(0)
              }}
            >
              {ACCOUNT_STATUS_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block">Has live selfie</span>
            <Select
              aria-label="Has live selfie"
              value={hasLiveSelfie}
              onChange={(event) => {
                setHasLiveSelfie(event.target.value as HasLiveSelfieFilter)
                setPage(0)
              }}
            >
              <option value="">Any</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </Select>
          </label>
          <label className="text-sm text-slate-600">
            <span className="mb-1 block">Page size</span>
            <Select
              aria-label="Page size"
              value={String(pageSize)}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(0)
              }}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </label>
        </CardContent>
      </Card>

      <p className="text-sm text-slate-600">
        Total: <span className="font-medium text-slate-900">{formatNumber(listQuery.data?.total ?? 0)}</span>
      </p>

      {actionMessage ? (
        <Alert
          className={cn(
            actionMessage.tone === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800',
          )}
        >
          {actionMessage.text}
        </Alert>
      ) : null}

      <QueryFeedback
        loading={false}
        error={listQuery.error}
        onRetry={() => void listQuery.refetch()}
      />

      {listQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={`photo-audit-skeleton-${index + 1}`} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {!listQuery.isLoading && !listQuery.error && items.length === 0 ? (
        <EmptyState title="No subscribed users match these filters." />
      ) : null}

      {items.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => (
            <Card key={item.userId}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  <UserLink userId={item.userId} label={item.fullName ?? item.userId} />
                </CardTitle>
                <p className="text-xs text-slate-500">
                  {item.memberId ?? '--'} · {item.phone ?? '--'} · {locationLabel(item)}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <PhotoPanel url={item.primaryPhotoUrl} label="Main photo" />
                  <PhotoPanel url={item.liveSelfieUrl} label="Live selfie" />
                </div>
                <div className="grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                  <p>
                    Face similarity:{' '}
                    <span className="font-medium text-slate-900">
                      {item.faceSimilarity != null ? formatNumber(item.faceSimilarity) : '--'}
                    </span>
                  </p>
                  <p>
                    Verified:{' '}
                    <span className="font-medium text-slate-900">{item.verifiedProfile ? 'Yes' : 'No'}</span>
                  </p>
                  <p>
                    Account:{' '}
                    <span className="font-medium text-slate-900">{item.accountStatus ?? '--'}</span>
                  </p>
                  <p>
                    Profile:{' '}
                    <span className="font-medium text-slate-900">{item.profileStatus ?? '--'}</span>
                  </p>
                  <p className="sm:col-span-2">
                    Selfie uploaded: {formatDateTime(item.liveSelfieUploadedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={routes.userDetail(item.userId)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
                  >
                    Open detail
                  </Link>
                  <Button
                    variant="destructive"
                    disabled={banMutation.isPending || item.accountStatus === 'BANNED'}
                    onClick={() => void handleBan(item)}
                  >
                    Ban
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      {items.length ? (
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" disabled={page <= 0} onClick={() => setPage((current) => current - 1)}>
            Previous
          </Button>
          <p className="text-sm text-slate-600">
            Page {page + 1} of {totalPages}
          </p>
          <Button
            variant="outline"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </section>
  )
}
