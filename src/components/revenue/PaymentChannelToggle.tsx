import type { AdminPaymentChannel } from '@/api/types'
import { Button } from '@/components/ui/button'

const OPTIONS: Array<{ id: AdminPaymentChannel; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'STORE', label: 'Store IAP' },
  { id: 'RAZORPAY', label: 'Razorpay' },
]

interface PaymentChannelToggleProps {
  value: AdminPaymentChannel
  onChange: (channel: AdminPaymentChannel) => void
}

export function PaymentChannelToggle({ value, onChange }: PaymentChannelToggleProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Payment channel">
      {OPTIONS.map((option) => (
        <Button
          key={option.id}
          variant={value === option.id ? 'default' : 'outline'}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
