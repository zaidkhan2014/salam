import { AgentPerformanceView } from '@/components/sales/AgentPerformanceView'
import { useAdminActiveSalesAgentPerformance } from '@/hooks/api/useAdminActiveSales'
import { ActiveUsersSubNav } from '@/pages/active-users/ActiveUsersSubNav'

export default function ActiveUsersPerformancePage() {
  return (
    <AgentPerformanceView
      title="Active Users Performance"
      description="Agent metrics for leads whose users were active in the selected range."
      subNav={<ActiveUsersSubNav />}
      usePerformance={useAdminActiveSalesAgentPerformance}
    />
  )
}
