import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCompactNumber } from '@/utils/format'

interface AgeByGenderKpiCardsProps {
  femaleTotal: number
  maleTotal: number
  unknownTotal: number
  missingDobCount: number
  subtitle: string
}

export function AgeByGenderKpiCards({
  femaleTotal,
  maleTotal,
  unknownTotal,
  missingDobCount,
  subtitle,
}: AgeByGenderKpiCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Female total</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatCompactNumber(femaleTotal)}</p>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Male total</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatCompactNumber(maleTotal)}</p>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Unknown gender</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatCompactNumber(unknownTotal)}</p>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Missing DOB</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-slate-900">{formatCompactNumber(missingDobCount)}</p>
          <p className="mt-1 text-xs text-slate-500">Blank or unparseable date of birth</p>
        </CardContent>
      </Card>
    </div>
  )
}
