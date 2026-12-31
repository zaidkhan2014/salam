import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RazorpayCheckoutCard } from '@/components/subscriptions/RazorpayCheckoutCard'

const mutateAsync = vi.fn()
let plansState: { data?: unknown; isLoading: boolean; isError: boolean; error: Error | null }
let existingState: { data?: unknown }
let pending = false

vi.mock('@/hooks/api/useAdminSubscriptions', () => ({
  useAdminGrantablePlans: () => plansState,
  useAdminRazorpayCheckout: () => existingState,
  useCreateAdminRazorpayCheckout: () => ({ mutateAsync, isPending: pending, data: undefined }),
}))

const plans = {
  periods: [
    {
      period: 'WEEKLY',
      plans: [
        {
          id: 'w-plus',
          name: 'Plus',
          displayOrder: 2,
          tierRank: 2,
          billingPeriod: 'WEEKLY',
          billingPeriodCount: 1,
          tierCode: 'PLUS',
          priceInPaise: 19900,
          verifiedContactsLimit: 7,
        },
        {
          id: 'w-basic',
          name: 'Basic',
          displayOrder: 1,
          tierRank: 1,
          billingPeriod: 'WEEKLY',
          billingPeriodCount: 1,
          tierCode: 'BASIC',
          priceInPaise: 9900,
          verifiedContactsLimit: 0,
        },
      ],
    },
    {
      period: 'QUARTERLY',
      plans: [
        {
          id: 'q-plus',
          name: 'Plus',
          displayOrder: 2,
          tierRank: 2,
          billingPeriod: 'QUARTERLY',
          billingPeriodCount: 1,
          tierCode: 'PLUS',
          salesOnly: true,
          priceInPaise: 499900,
          verifiedContactsLimit: 210,
        },
      ],
    },
  ],
}

describe('RazorpayCheckoutCard', () => {
  beforeEach(() => {
    mutateAsync.mockReset()
    pending = false
    plansState = { data: plans, isLoading: false, isError: false, error: null }
    existingState = { data: null }
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
  })

  it('lists plans of the selected period ordered by displayOrder, and switches period', () => {
    render(<RazorpayCheckoutCard userId="u1" />)

    const planSelect = screen.getByLabelText('Plan') as HTMLSelectElement
    expect(Array.from(planSelect.options).map((o) => o.text)).toEqual([
      'Select plan',
      'Basic — ₹99 · 0 contacts',
      'Plus — ₹199 · 7 contacts',
    ])

    fireEvent.change(screen.getByLabelText('Billing period'), { target: { value: 'QUARTERLY' } })
    expect(Array.from((screen.getByLabelText('Plan') as HTMLSelectElement).options).map((o) => o.text)).toEqual([
      'Select plan',
      'Plus — ₹4,999 · 210 contacts',
    ])
  })

  it('keeps the generate button disabled until a plan is chosen', () => {
    render(<RazorpayCheckoutCard userId="u1" />)
    expect(screen.getByRole('button', { name: 'Generate payment link' })).toBeDisabled()
  })

  it('confirms then creates a checkout link', async () => {
    mutateAsync.mockResolvedValue({
      planId: 'w-basic',
      planName: 'Basic',
      razorpaySubscriptionId: 'sub_1',
      shortUrl: 'https://rzp.io/i/abc',
      amountInPaise: 9900,
      currency: 'INR',
      status: 'CREATED',
      reused: false,
    })
    render(<RazorpayCheckoutCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate payment link' }))

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({ planId: 'w-basic' }))
    expect(window.confirm).toHaveBeenCalled()
  })

  it('does not call the API when the confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<RazorpayCheckoutCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate payment link' }))

    expect(mutateAsync).not.toHaveBeenCalled()
  })

  it('shows the API error message on failure', async () => {
    mutateAsync.mockRejectedValue(new Error('User has an active App Store / Play subscription'))
    render(<RazorpayCheckoutCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate payment link' }))

    expect(await screen.findByText(/active App Store \/ Play subscription/)).toBeInTheDocument()
  })

  it('shows an existing unpaid link from GET', () => {
    existingState = {
      data: {
        planId: 'q-plus',
        planName: 'Plus',
        razorpaySubscriptionId: 'sub_old',
        shortUrl: 'https://rzp.io/i/old',
        amountInPaise: 499900,
        currency: 'INR',
        status: 'CREATED',
        reused: false,
      },
    }
    render(<RazorpayCheckoutCard userId="u1" />)

    expect(screen.getByText('https://rzp.io/i/old')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
  })

  it('shows an error and no form when plans fail to load', () => {
    plansState = { data: undefined, isLoading: false, isError: true, error: new Error('boom') }
    render(<RazorpayCheckoutCard userId="u1" />)

    expect(screen.getByText('boom')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Generate payment link' })).not.toBeInTheDocument()
  })
})
