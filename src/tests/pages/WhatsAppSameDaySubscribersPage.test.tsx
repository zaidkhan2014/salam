import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import WhatsAppSameDaySubscribersPage from '@/pages/whatsapp-same-day/WhatsAppSameDaySubscribersPage'

vi.mock('@/hooks/api/useAdminFeed', () => ({
  useAdminWhatsAppSameDaySubscribers: () => ({
    data: { whatsappRecipients: 0, sameDaySubscribers: 0, items: [] },
    error: null,
    isError: false,
    isLoading: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}))

describe('WhatsAppSameDaySubscribersPage', () => {
  it('renders header, KPIs, and empty state', () => {
    render(
      <MemoryRouter>
        <WhatsAppSameDaySubscribersPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'WhatsApp Same-Day Subscribers' })).toBeInTheDocument()
    expect(screen.getByText('WhatsApp recipients')).toBeInTheDocument()
    expect(screen.getByText('Same-day subscribers')).toBeInTheDocument()
    expect(screen.getByText('No same-day subscribers right now.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
  })
})
