export const GENDER_CHART_COLORS = {
  male: '#0f172a',
  female: '#ec4899',
  unknown: '#94a3b8',
} as const

/** Platform × gender series colors (iOS darker / Android lighter variants). */
export const GENDER_PLATFORM_CHART_COLORS = {
  maleIos: '#0f172a',
  maleAndroid: '#64748b',
  femaleIos: '#be185d',
  femaleAndroid: '#f9a8d4',
  unknownIos: '#64748b',
  unknownAndroid: '#cbd5e1',
} as const
