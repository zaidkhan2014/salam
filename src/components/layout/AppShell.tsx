import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  BarChart3,
  Crown,
  Database,
  Funnel,
  HandCoins,
  ShieldAlert,
  Users,
  Globe,
  MessageSquare,
  MessagesSquare,
  Heart,
  HeartHandshake,
  IndianRupee,
  PieChart,
  Repeat,
  LogOut,
  ScanSearch,
  Smartphone,
  LogIn,
  PhoneMissed,
  ThumbsUp,
  ClipboardList,
  UserCheck,
  UserMinus,
  UserX,
  UsersRound,
  LineChart,
  Images,
  MessageCircle,
} from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { isSalesAgent } from '@/features/auth/session'
import { useAdminVipPendingCount } from '@/hooks/api/useAdminVip'
import { cn } from '@/lib/cn'
import { formatVipPendingBadge } from '@/pages/vip/vipConstants'
import { routes } from '@/router/paths'

const links = [
  { to: routes.overview, label: 'Overview', icon: BarChart3 },
  { to: routes.funnel, label: 'Funnel', icon: Funnel },
  { to: routes.revenue, label: 'Revenue', icon: IndianRupee },
  { to: routes.matching, label: 'Matching', icon: HeartHandshake },
  { to: routes.chat, label: 'Chat', icon: MessageSquare },
  { to: routes.chatConversations, label: 'Chat Conversations', icon: MessagesSquare },
  { to: routes.safety, label: 'Safety', icon: ShieldAlert },
  { to: routes.demographics, label: 'Demographics', icon: PieChart },
  { to: routes.onboardingDropoff, label: 'Onboarding Dropoff', icon: UserMinus },
  { to: routes.dayGenderCounts, label: 'Day Gender Counts', icon: UsersRound },
  { to: routes.retention, label: 'Retention', icon: Repeat },
  { to: routes.lifeTogether, label: 'Life Together', icon: HandCoins },
  { to: routes.selfie, label: 'Selfie', icon: BadgeCheck },
  { to: routes.searchIndex, label: 'Search Index', icon: ScanSearch },
  { to: routes.otp, label: 'OTP', icon: Smartphone },
  { to: routes.loginFunnel, label: 'Login Funnel', icon: LogIn },
  { to: routes.otpUnverified, label: 'OTP Unverified', icon: PhoneMissed },
  { to: routes.likes, label: 'Likes', icon: ThumbsUp },
  { to: routes.users, label: 'Users', icon: Users },
  { to: routes.nonIndianOnboarded, label: 'Non-Indian Onboarded', icon: Globe },
  { to: routes.subscribedPhotoAudit, label: 'Subscribed Photo Audit', icon: Images },
  { to: routes.whatsappSameDay, label: 'WhatsApp Same-Day', icon: MessageCircle },
  { to: routes.reviewQueue, label: 'Review Queue', icon: UserCheck },
  { to: routes.reports, label: 'Reports', icon: ClipboardList },
  { to: routes.sales, label: 'Sales', icon: Database },
  { to: routes.activeUsers, label: 'Active Users', icon: UsersRound },
  { to: routes.matchedUsers, label: 'Matched Users', icon: Heart },
  { to: routes.vip, label: 'VIP Customers', icon: Crown, showVipBadge: true },
  { to: routes.deletedAccounts, label: 'Deleted Accounts', icon: UserX },
  { to: routes.performance, label: 'Performance', icon: LineChart, hideForAgent: true },
] as const

function VipPendingBadge({ count, compact }: { count: number; compact?: boolean }) {
  const label = formatVipPendingBadge(count)
  if (!label) return null
  return (
    <span
      className={cn(
        'absolute flex items-center justify-center rounded-full bg-red-500 font-semibold text-white',
        compact
          ? '-right-1.5 -top-1.5 min-h-[1rem] min-w-[1rem] px-1 text-[9px] leading-none'
          : '-right-2 -top-2 min-h-[1.125rem] min-w-[1.125rem] px-1 text-[10px] leading-none',
      )}
      aria-label={`${count} pending VIP leads`}
    >
      {label}
    </span>
  )
}

export function AppShell() {
  const navigate = useNavigate()
  const { logout, session } = useAuth()
  const agent = isSalesAgent(session)
  const pendingQuery = useAdminVipPendingCount()
  const pendingCount = pendingQuery.isLoading ? 0 : (pendingQuery.data ?? 0)
  const visibleLinks = links.filter((item) => !('hideForAgent' in item && item.hideForAgent && agent))

  return (
    <div className="min-h-screen min-w-0 bg-slate-50 md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-10 flex h-fit min-w-0 items-center justify-between border-b border-slate-200 bg-white p-3 md:h-screen md:flex-col md:items-stretch md:justify-start md:overflow-hidden md:border-b-0 md:border-r md:p-4">
        <div className="min-w-0 md:min-h-0 md:flex-1 md:overflow-y-auto">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Admin Panel</h2>
          <nav className="hidden space-y-1 md:block">
            {visibleLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100',
                    isActive && 'bg-slate-900 text-white hover:bg-slate-900',
                  )
                }
              >
                <span className="relative inline-flex shrink-0">
                  <item.icon size={16} />
                  {'showVipBadge' in item && item.showVipBadge ? (
                    <VipPendingBadge count={pendingCount} />
                  ) : null}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <button
          type="button"
          onClick={() => {
            logout()
            navigate(routes.login)
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 md:mt-auto md:border-t md:border-slate-200 md:pt-3"
        >
          <LogOut size={16} />
          Logout
        </button>
      </aside>
      <main className="min-w-0 p-4 md:p-6">
        <div className="mx-auto w-full min-w-0 max-w-7xl">
          <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {visibleLinks.map((item) => (
              <NavLink
                key={`mobile-${item.to}`}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600',
                    isActive && 'border-slate-900 bg-slate-900 text-white',
                  )
                }
              >
                {item.label}
                {'showVipBadge' in item && item.showVipBadge ? (
                  <VipPendingBadge count={pendingCount} compact />
                ) : null}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
