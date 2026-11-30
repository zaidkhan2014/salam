import { useQuery } from '@tanstack/react-query'
import { adminClient } from '@/api/client'
import { adminEndpoints } from '@/api/endpoints'
import { cleanQueryParams } from '@/api/params'
import type {
  AdminMetricsResponse,
  AdminSalesAgentPerformanceResponse,
  PerformanceDateFilters,
} from '@/api/types'

export function useAdminPerformanceAgents(filters: PerformanceDateFilters) {
  return useQuery({
    queryKey: ['admin-performance-agents', filters],
    queryFn: async () => {
      const response = await adminClient.get<AdminSalesAgentPerformanceResponse>(
        adminEndpoints.performance.agents,
        { params: cleanQueryParams(filters) },
      )
      return response.data
    },
  })
}

export function useAdminPerformanceSummary(filters: PerformanceDateFilters) {
  return useQuery({
    queryKey: ['admin-performance-summary', filters],
    queryFn: async () => {
      const response = await adminClient.get<AdminMetricsResponse>(adminEndpoints.performance.summary, {
        params: cleanQueryParams(filters),
      })
      return response.data
    },
  })
}
