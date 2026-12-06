import type { CityDistributionStats, GenderSnapshot, GenderTrendPoint, PlatformGenderCounts } from '@/api/types'
import { GENDER_CHART_COLORS } from '@/components/genderMonitoring/genderChartColors'

export interface GenderChartDatum {
  key: 'male' | 'female' | 'unknown'
  label: string
  value: number
  color: string
}

export interface GenderPlatformInflowRow {
  bucket: string
  maleIos: number
  maleAndroid: number
  femaleIos: number
  femaleAndroid: number
  unknownIos: number
  unknownAndroid: number
}

export const EMPTY_PLATFORM_GENDER_COUNTS: PlatformGenderCounts = {
  male: 0,
  female: 0,
  unknown: 0,
  total: 0,
}

const PROFILE_STATUS_ORDER = ['APPROVED', 'PENDING', 'REJECTED']

export function buildGenderPieData(snapshot: GenderSnapshot): GenderChartDatum[] {
  const points: GenderChartDatum[] = [
    { key: 'male', label: 'Male', value: snapshot.male, color: GENDER_CHART_COLORS.male },
    { key: 'female', label: 'Female', value: snapshot.female, color: GENDER_CHART_COLORS.female },
  ]
  if (snapshot.unknown > 0) {
    points.push({ key: 'unknown', label: 'Unknown', value: snapshot.unknown, color: GENDER_CHART_COLORS.unknown })
  }
  return points
}

export function buildProfileStatusRows(byProfileStatus: Record<string, GenderSnapshot>) {
  const ordered = PROFILE_STATUS_ORDER.filter((status) => byProfileStatus[status])
  const extras = Object.keys(byProfileStatus).filter((status) => !PROFILE_STATUS_ORDER.includes(status))
  return [...ordered, ...extras].map((status) => ({
    status,
    ...byProfileStatus[status],
  }))
}

export function buildGenderPlatformInflowRows(series: GenderTrendPoint[]): GenderPlatformInflowRow[] {
  return series.map((point) => {
    const ios = point.ios ?? EMPTY_PLATFORM_GENDER_COUNTS
    const android = point.android ?? EMPTY_PLATFORM_GENDER_COUNTS
    return {
      bucket: point.bucket,
      maleIos: ios.male,
      maleAndroid: android.male,
      femaleIos: ios.female,
      femaleAndroid: android.female,
      unknownIos: ios.unknown,
      unknownAndroid: android.unknown,
    }
  })
}

export function hasPlatformInflowData(series: GenderTrendPoint[]): boolean {
  return series.some((point) => {
    const ios = point.ios ?? EMPTY_PLATFORM_GENDER_COUNTS
    const android = point.android ?? EMPTY_PLATFORM_GENDER_COUNTS
    const unknown = point.platformUnknown ?? EMPTY_PLATFORM_GENDER_COUNTS
    return ios.total + android.total + unknown.total > 0
  })
}

export function hasTrendData(series: GenderTrendPoint[]): boolean {
  return series.length > 0
}

export function hasCityData(cityDistribution: CityDistributionStats): boolean {
  return cityDistribution.cities.length > 0
}

export function formatRangeLabel(start: string, end: string): string {
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return 'Selected range'
  }
  return `${startDate.toLocaleDateString('en-IN')} - ${endDate.toLocaleDateString('en-IN')}`
}
