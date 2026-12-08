import type { UseQueryResult } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { AdminAgeByGenderResponse } from '@/api/types'
import { AgeByGenderSection } from '@/components/ageByGender/AgeByGenderSection'

vi.mock('recharts', () => {
  const Mock = ({ children }: { children?: ReactNode }) => <div>{children}</div>
  return {
    ResponsiveContainer: Mock,
    BarChart: Mock,
    Bar: Mock,
    CartesianGrid: Mock,
    XAxis: Mock,
    YAxis: Mock,
    Tooltip: Mock,
    Legend: Mock,
  }
})

function makeSuccessQuery(data: AdminAgeByGenderResponse): UseQueryResult<AdminAgeByGenderResponse, Error> {
  return {
    data,
    error: null,
    isError: false,
    isLoading: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    refetch: vi.fn(),
    fetchStatus: 'idle',
  } as unknown as UseQueryResult<AdminAgeByGenderResponse, Error>
}

describe('AgeByGenderSection', () => {
  it('renders KPI cards and age chart title', () => {
    const data: AdminAgeByGenderResponse = {
      maleTotal: 17,
      femaleTotal: 8,
      unknownTotal: 2,
      missingDobCount: 1,
      byAge: [
        { age: 22, male: 0, female: 5, unknown: 0 },
        { age: 25, male: 10, female: 3, unknown: 0 },
        { age: 30, male: 7, female: 0, unknown: 2 },
      ],
    }

    render(<AgeByGenderSection query={makeSuccessQuery(data)} />)

    expect(screen.getByText('Female total')).toBeInTheDocument()
    expect(screen.getByText('Male total')).toBeInTheDocument()
    expect(screen.getByText('Unknown gender')).toBeInTheDocument()
    expect(screen.getByText('Missing DOB')).toBeInTheDocument()
    expect(screen.getByText('Counts by age')).toBeInTheDocument()
    expect(screen.getAllByText(/all-time/).length).toBeGreaterThanOrEqual(1)
  })

  it('shows the requested date range in subtitles', () => {
    const data: AdminAgeByGenderResponse = {
      maleTotal: 1,
      femaleTotal: 1,
      unknownTotal: 0,
      missingDobCount: 0,
      byAge: [{ age: 24, male: 1, female: 1, unknown: 0 }],
      start: '2026-01-01T00:00:00Z',
      end: '2026-02-01T00:00:00Z',
    }

    render(<AgeByGenderSection query={makeSuccessQuery(data)} />)

    expect(screen.queryByText(/all-time/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/ to /).length).toBeGreaterThanOrEqual(1)
  })
})
