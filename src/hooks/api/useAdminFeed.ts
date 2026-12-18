import { useQuery } from '@tanstack/react-query'
import { adminClient } from '@/api/client'
import { adminEndpoints } from '@/api/endpoints'
import type { AdminWhatsAppSameDaySubscribersResponse } from '@/api/types'

/** Live Redis pulse of WhatsApp interest recipients who subscribed the same IST day. */
export function useAdminWhatsAppSameDaySubscribers() {
  return useQuery({
    queryKey: ['admin-whatsapp-same-day-subscribers'],
    queryFn: async () => {
      const response = await adminClient.get<AdminWhatsAppSameDaySubscribersResponse>(
        adminEndpoints.feed.whatsappSameDaySubscribers,
      )
      return response.data
    },
  })
}
