import { AgentPerformanceView } from '@/components/sales/AgentPerformanceView'
import { useAdminDeletedSalesAgentPerformance } from '@/hooks/api/useAdminDeletedSales'
import { DeletedAccountsSubNav } from '@/pages/deleted-accounts/DeletedAccountsSubNav'

export default function DeletedAccountsPerformancePage() {
  return (
    <AgentPerformanceView
      title="Deleted Accounts Performance"
      description="Agent metrics for deleted-account (win-back) leads."
      subNav={<DeletedAccountsSubNav />}
      usePerformance={useAdminDeletedSalesAgentPerformance}
    />
  )
}
