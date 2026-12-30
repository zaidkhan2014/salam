import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AdminSubscriptionRevenuePoint } from '@/api/types'
import {
  formatInr,
  hasCombinedRevenueSeries,
} from '@/components/revenue/subscriptionRevenueTransforms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CombinedRevenueTrendChartProps {
  series: AdminSubscriptionRevenuePoint[]
}

export function CombinedRevenueTrendChart({ series }: CombinedRevenueTrendChartProps) {
  if (!hasCombinedRevenueSeries(series)) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store vs Razorpay gross</CardTitle>
        <p className="text-xs text-slate-500">INR customer-paid amounts by channel</p>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(value: number) => formatInr(value)} width={72} />
            <Tooltip formatter={(value) => formatInr(typeof value === 'number' ? value : Number(value))} />
            <Legend />
            <Line
              isAnimationActive={false}
              type="monotone"
              dataKey="grossRevenue"
              name="Store IAP"
              stroke="#0f172a"
              strokeWidth={2}
              dot={false}
            />
            <Line
              isAnimationActive={false}
              type="monotone"
              dataKey="razorpayGrossRevenue"
              name="Razorpay"
              stroke="#0f766e"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
