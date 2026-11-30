import { describe, expect, it } from 'vitest'
import { salesSummaryMetricLabel } from '@/pages/sales/salesConstants'
import { formatDateTime, formatPercent } from '@/utils/format'

describe('salesSummaryMetricLabel', () => {
  it('labels keys from every sales surface', () => {
    expect(salesSummaryMetricLabel('sales_total_leads')).toBe('Total leads')
    expect(salesSummaryMetricLabel('sales_assigned_total')).toBe('Leads in CRM')
    expect(salesSummaryMetricLabel('active_sales_live_pipeline')).toBe('Live pipeline')
    expect(salesSummaryMetricLabel('deleted_sales_follow_up_upcoming')).toBe('Follow-up next 7 days')
  })

  it('falls back to a readable key', () => {
    expect(salesSummaryMetricLabel('deleted_sales_something_new')).toBe('something new')
  })
})

describe('IST formatting', () => {
  it('formats instants in Asia/Kolkata regardless of browser zone', () => {
    expect(formatDateTime('2026-03-10T20:00:00Z')).toContain('11 Mar 2026')
  })

  it('formats percentages', () => {
    expect(formatPercent(40)).toBe('40%')
    expect(formatPercent(undefined)).toBe('--')
  })
})
