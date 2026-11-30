import { AgentPerformanceView } from '@/components/sales/AgentPerformanceView'
import { useAdminSalesAgentPerformance } from '@/hooks/api/useAdminSales'
import { SalesSubNav } from '@/pages/sales/SalesSubNav'

export default function SalesPerformancePage() {
  return (
    <AgentPerformanceView
      title="Agent Performance"
      description="Every sales employee's claims, calls, pipeline, follow-ups and conversions."
      subNav={<SalesSubNav />}
      usePerformance={useAdminSalesAgentPerformance}
    />
  )
}
