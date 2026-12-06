import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { GenderTrendPoint } from '@/api/types'
import { GENDER_PLATFORM_CHART_COLORS } from '@/components/genderMonitoring/genderChartColors'
import {
  buildGenderPlatformInflowRows,
  formatRangeLabel,
  hasPlatformInflowData,
} from '@/components/genderMonitoring/genderMonitoringTransforms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface GenderPlatformInflowStackedBarProps {
  title: string
  series: GenderTrendPoint[]
  start: string
  end: string
}

export function GenderPlatformInflowStackedBar({
  title,
  series,
  start,
  end,
}: GenderPlatformInflowStackedBarProps) {
  if (!hasPlatformInflowData(series)) {
    return null
  }

  const data = buildGenderPlatformInflowRows(series)
  const showUnknown = data.some((row) => row.unknownIos > 0 || row.unknownAndroid > 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-xs text-slate-500">
          Daily new completions by gender and platform ({formatRangeLabel(start, end)})
        </p>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="maleIos"
              stackId="male"
              fill={GENDER_PLATFORM_CHART_COLORS.maleIos}
              name="Male iOS"
              isAnimationActive={false}
            />
            <Bar
              dataKey="maleAndroid"
              stackId="male"
              fill={GENDER_PLATFORM_CHART_COLORS.maleAndroid}
              name="Male Android"
              isAnimationActive={false}
            />
            <Bar
              dataKey="femaleIos"
              stackId="female"
              fill={GENDER_PLATFORM_CHART_COLORS.femaleIos}
              name="Female iOS"
              isAnimationActive={false}
            />
            <Bar
              dataKey="femaleAndroid"
              stackId="female"
              fill={GENDER_PLATFORM_CHART_COLORS.femaleAndroid}
              name="Female Android"
              isAnimationActive={false}
            />
            {showUnknown ? (
              <>
                <Bar
                  dataKey="unknownIos"
                  stackId="unknown"
                  fill={GENDER_PLATFORM_CHART_COLORS.unknownIos}
                  name="Unknown iOS"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="unknownAndroid"
                  stackId="unknown"
                  fill={GENDER_PLATFORM_CHART_COLORS.unknownAndroid}
                  name="Unknown Android"
                  isAnimationActive={false}
                />
              </>
            ) : null}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
