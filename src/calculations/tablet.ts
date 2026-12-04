export interface TabletAnalysis {
  tabletStrengthMg: number
  tabletCount: number
  totalActiveMg: number
  measuredPowderMg: number
  excipientMg: number
  excipientPercent: number
  apiPercent: number
}

export function analyzeTablets(
  tabletStrengthMg: number,
  tabletCount: number,
  measuredPowderMg: number,
): TabletAnalysis {
  const totalActiveMg = tabletStrengthMg * tabletCount
  const excipientMg = Math.max(0, measuredPowderMg - totalActiveMg)
  const apiPercent =
    measuredPowderMg > 0 ? (totalActiveMg / measuredPowderMg) * 100 : 0
  const excipientPercent = measuredPowderMg > 0 ? 100 - apiPercent : 0

  return {
    tabletStrengthMg,
    tabletCount,
    totalActiveMg,
    measuredPowderMg,
    excipientMg,
    excipientPercent,
    apiPercent,
  }
}

export interface PowderEquivalence {
  requiredActiveMg: number
  totalActiveMg: number
  totalPowderMg: number
  requiredPowderMg: number
  formula: string
  substitution: string
  explanation: string
}

export function powderForActiveDrug(
  requiredActiveMg: number,
  totalActiveMg: number,
  totalPowderMg: number,
): PowderEquivalence {
  const requiredPowderMg =
    totalActiveMg > 0 ? (requiredActiveMg * totalPowderMg) / totalActiveMg : 0

  return {
    requiredActiveMg,
    totalActiveMg,
    totalPowderMg,
    requiredPowderMg,
    formula: 'Required powder (mg) = (Required active × Total powder) ÷ Total active',
    substitution: `(${requiredActiveMg} × ${totalPowderMg}) ÷ ${totalActiveMg}`,
    explanation:
      'This converts a target mass of active pharmaceutical ingredient into the corresponding mass of crushed tablet powder, including excipients. It describes tablet content only — not a validated injectable solution.',
  }
}