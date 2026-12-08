import type { UseQueryResult } from '@tanstack/react-query'
import type { AdminAgeByGenderResponse } from '@/api/types'
import { AgeByGenderBarChart } from '@/components/ageByGender/AgeByGenderBarChart'
import { AgeByGenderKpiCards } from '@/components/ageByGender/AgeByGenderKpiCards'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { Skeleton } from '@/components/ui/skeleton'

const SUBTITLE_PREFIX = 'Approved + onboarded (includes deleted accounts)'

function formatDay(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-IN', { dateStyle: 'medium' })
}

function buildAgeSubtitle(start?: string | null, end?: string | null) {
  if (!start && !end) {
    return `${SUBTITLE_PREFIX} · all-time`
  }
  return `${SUBTITLE_PREFIX} · ${start ? formatDay(start) : 'beginning'} to ${end ? formatDay(end) : 'now'}`
}

interface AgeByGenderSectionProps {
  query: UseQueryResult<AdminAgeByGenderResponse, Error>
}

export function AgeByGenderSection({ query }: AgeByGenderSectionProps) {
  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (query.isError) {
    return <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
  }

  const data = query.data
  if (!data) {
    return null
  }

  const subtitle = buildAgeSubtitle(data.start, data.end)

  return (
    <div className="space-y-4">
      <AgeByGenderKpiCards
        femaleTotal={data.femaleTotal}
        maleTotal={data.maleTotal}
        unknownTotal={data.unknownTotal}
        missingDobCount={data.missingDobCount}
        subtitle={subtitle}
      />
      <AgeByGenderBarChart title="Counts by age" subtitle={subtitle} data={data.byAge} />
    </div>
  )
}
