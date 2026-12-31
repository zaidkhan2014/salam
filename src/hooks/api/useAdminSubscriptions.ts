import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { adminClient } from '@/api/client'
import { adminEndpoints } from '@/api/endpoints'
import type {
  AdminRazorpayCheckoutRequest,
  AdminRazorpayCheckoutResponse,
  AdminSubscriptionPlansResponse,
} from '@/api/types'

/** Paywall + sales Razorpay plans change rarely, so keep them for a while. */
export function useAdminGrantablePlans() {
  return useQuery({
    queryKey: ['admin-subscription-plans'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const response = await adminClient.get<AdminSubscriptionPlansResponse>(adminEndpoints.subscriptions.plans)
      return response.data
    },
  })
}

/** Every detail view that shows `subscribed` for this user. */
const DETAIL_QUERY_KEYS = [
  'admin-user-detail',
  'admin-sales-lead-detail',
  'admin-active-sales-lead-detail',
  'admin-vip-lead-detail',
] as const

export function useAdminRazorpayCheckout(userId: string) {
  return useQuery({
    queryKey: ['admin-razorpay-checkout', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      try {
        const response = await adminClient.get<AdminRazorpayCheckoutResponse>(
          adminEndpoints.subscriptions.razorpayCheckout(userId),
        )
        return response.data
      } catch (err) {
        if (isAxiosError(err) && err.response?.status === 404) {
          return null
        }
        throw err
      }
    },
  })
}

export function useCreateAdminRazorpayCheckout(userId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: AdminRazorpayCheckoutRequest) => {
      const response = await adminClient.post<AdminRazorpayCheckoutResponse>(
        adminEndpoints.subscriptions.razorpayCheckout(userId),
        body,
      )
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['admin-razorpay-checkout', userId], data)
      for (const key of DETAIL_QUERY_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [key, userId] })
      }
    },
  })
}
