import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AgeGenderCount } from '@/api/types'
import { GENDER_CHART_COLORS } from '@/components/genderMonitoring/genderChartColors'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface AgeByGenderBarChartProps {
  title: string
  subtitle: string
  data: AgeGenderCount[]
}

export function AgeByGenderBarChart({ title, subtitle, data }: AgeByGenderBarChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-500">No age data for this cohort.</p>
        </CardContent>
      </Card>
    )
  }

  const showUnknown = data.some((row) => row.unknown > 0)
  const chartHeight = Math.max(320, Math.min(720, data.length * 28))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </CardHeader>
      <CardContent style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="age" tick={{ fontSize: 11 }} label={{ value: 'Age', position: 'insideBottom', offset: -2 }} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="female" fill={GENDER_CHART_COLORS.female} name="Female" isAnimationActive={false} />
            <Bar dataKey="male" fill={GENDER_CHART_COLORS.male} name="Male" isAnimationActive={false} />
            {showUnknown ? (
              <Bar dataKey="unknown" fill={GENDER_CHART_COLORS.unknown} name="Unknown" isAnimationActive={false} />
            ) : null}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
