import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import SubscribedPhotoAuditPage from '@/pages/subscribed-photo-audit/SubscribedPhotoAuditPage'

vi.mock('@/hooks/api/useAdminUsers', () => ({
  useAdminSubscribedPhotoAudit: () => ({
    data: { items: [], page: 0, size: 20, total: 0 },
    error: null,
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
  }),
  useBanUser: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

describe('SubscribedPhotoAuditPage', () => {
  it('renders header, filters, and empty state', () => {
    render(
      <MemoryRouter>
        <SubscribedPhotoAuditPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Subscribed Photo Audit' })).toBeInTheDocument()
    expect(screen.getByLabelText('Search subscribed photo audit')).toBeInTheDocument()
    expect(screen.getByLabelText('Has live selfie')).toBeInTheDocument()
    expect(screen.getByText('No subscribed users match these filters.')).toBeInTheDocument()
  })
})
