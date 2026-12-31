import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import type { AdminRazorpayCheckoutResponse, AdminSubscriptionPlan } from '@/api/types'
import { useAdminGrantablePlans, useAdminRazorpayCheckout, useCreateAdminRazorpayCheckout } from '@/hooks/api/useAdminSubscriptions'

const PERIOD_LABELS: Record<string, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: '3-month',
}

interface RazorpayCheckoutCardProps {
  userId: string
  className?: string
}

function formatInrPaise(paise: number | null | undefined): string | null {
  if (paise == null || Number.isNaN(paise)) return null
  return `₹${(paise / 100).toLocaleString('en-IN')}`
}

function planOptionLabel(plan: AdminSubscriptionPlan): string {
  const price = formatInrPaise(plan.priceInPaise ?? null)
  const contacts =
    plan.verifiedContactsLimit != null ? `${plan.verifiedContactsLimit} contacts` : null
  const extras = [price, contacts].filter(Boolean).join(' · ')
  return extras ? `${plan.name} — ${extras}` : plan.name
}

/**
 * Creates a Razorpay hosted payment link (`POST /api/admin/subscriptions/{userId}/razorpay-checkout`).
 * Does not grant access until the customer pays.
 */
export function RazorpayCheckoutCard({ userId, className }: RazorpayCheckoutCardProps) {
  const plansQuery = useAdminGrantablePlans()
  const existingQuery = useAdminRazorpayCheckout(userId)
  const createLink = useCreateAdminRazorpayCheckout(userId)

  const [period, setPeriod] = useState('')
  const [planId, setPlanId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const periods = useMemo(
    () => (plansQuery.data?.periods ?? []).filter((group) => group.plans.length > 0),
    [plansQuery.data],
  )
  const activePeriod = period || periods[0]?.period || ''
  const planOptions = useMemo(
    () =>
      [...(periods.find((group) => group.period === activePeriod)?.plans ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      ),
    [periods, activePeriod],
  )
  const selectedPlan = planOptions.find((plan) => plan.id === planId) ?? null
  const checkout: AdminRazorpayCheckoutResponse | null = createLink.data ?? existingQuery.data ?? null

  async function handleGenerate() {
    if (!selectedPlan) return
    const periodLabel = PERIOD_LABELS[activePeriod] ?? activePeriod
    const confirmed = window.confirm(
      `Generate a Razorpay payment link for user ${userId} on ${selectedPlan.name} (${periodLabel})? They are not subscribed until they pay.`,
    )
    if (!confirmed) return
    setError(null)
    setCopied(false)
    try {
      await createLink.mutateAsync({ planId: selectedPlan.id })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate payment link')
    }
  }

  async function handleCopy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
      setError('Could not copy link')
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Razorpay payment link</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {plansQuery.isLoading ? <p className="text-slate-500">Loading plans...</p> : null}
        {plansQuery.isError ? (
          <Alert className="border-red-200 bg-red-50 text-red-700">
            {plansQuery.error instanceof Error ? plansQuery.error.message : 'Failed to load plans'}
          </Alert>
        ) : null}

        {periods.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Billing period</span>
                <Select
                  aria-label="Billing period"
                  value={activePeriod}
                  onChange={(event) => {
                    setPeriod(event.target.value)
                    setPlanId('')
                  }}
                  disabled={createLink.isPending}
                >
                  {periods.map((group) => (
                    <option key={group.period} value={group.period}>
                      {PERIOD_LABELS[group.period] ?? group.period}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Plan</span>
                <Select
                  aria-label="Plan"
                  value={planId}
                  onChange={(event) => setPlanId(event.target.value)}
                  disabled={createLink.isPending}
                >
                  <option value="">Select plan</option>
                  {planOptions.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {planOptionLabel(plan)}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
            <Button onClick={() => void handleGenerate()} disabled={!selectedPlan || createLink.isPending}>
              {createLink.isPending ? 'Generating...' : 'Generate payment link'}
            </Button>
          </>
        ) : null}

        {error ? <Alert className="border-red-200 bg-red-50 text-red-700">{error}</Alert> : null}

        {checkout?.shortUrl ? (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
            <p>
              {checkout.reused ? 'Existing unpaid link' : 'Payment link'} for {checkout.planName ?? checkout.planId}{' '}
              ({checkout.status ?? 'CREATED'}).
            </p>
            <p className="mt-1 break-all font-mono text-xs">{checkout.shortUrl}</p>
            <Button
              className="mt-2"
              variant="outline"
              onClick={() => void handleCopy(checkout.shortUrl as string)}
            >
              {copied ? 'Copied' : 'Copy link'}
            </Button>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  )
}
