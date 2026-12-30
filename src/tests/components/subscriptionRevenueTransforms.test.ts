import { describe, expect, it } from 'vitest'
import {
  formatCommissionRate,
  formatInr,
  hasCombinedRevenueSeries,
  hasSubscriptionRevenueSeries,
} from '@/components/revenue/subscriptionRevenueTransforms'

describe('subscriptionRevenueTransforms', () => {
  it('detects empty series as no data', () => {
    expect(hasSubscriptionRevenueSeries([])).toBe(false)
    expect(
      hasSubscriptionRevenueSeries([
        { bucket: '2026-11-01', newSubscriptions: 0, renewals: 0, grossRevenue: 0, netRevenue: 0 },
      ]),
    ).toBe(false)
  })

  it('detects volume or money activity', () => {
    expect(
      hasSubscriptionRevenueSeries([
        { bucket: '2026-11-01', newSubscriptions: 1, renewals: 0, grossRevenue: 0, netRevenue: 0 },
      ]),
    ).toBe(true)
    expect(
      hasSubscriptionRevenueSeries([
        { bucket: '2026-11-01', newSubscriptions: 0, renewals: 0, grossRevenue: 10, netRevenue: 8.5 },
      ]),
    ).toBe(true)
  })

  it('formats INR and commission rate', () => {
    expect(formatInr(59.99)).toContain('59.99')
    expect(formatInr(59.99)).toMatch(/^₹/)
    expect(formatCommissionRate(0.15)).toBe('15%')
  })

  it('treats Razorpay-only points as empty for store IAP charts', () => {
    expect(
      hasSubscriptionRevenueSeries([
        {
          bucket: '2026-11-01',
          newSubscriptions: 0,
          renewals: 0,
          grossRevenue: 0,
          netRevenue: 0,
          razorpayGrossRevenue: 99,
          razorpayNetRevenue: 90,
        },
      ]),
    ).toBe(false)
  })

  it('detects combined store vs Razorpay gross', () => {
    expect(
      hasCombinedRevenueSeries([
        { bucket: '2026-11-01', newSubscriptions: 0, renewals: 0, grossRevenue: 0, netRevenue: 0 },
      ]),
    ).toBe(false)
    expect(
      hasCombinedRevenueSeries([
        {
          bucket: '2026-11-01',
          newSubscriptions: 0,
          renewals: 0,
          grossRevenue: 0,
          netRevenue: 0,
          razorpayGrossRevenue: 10,
        },
      ]),
    ).toBe(true)
  })
})
