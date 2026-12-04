import type { ConcentrationUnit } from '../types/experiment'

export function concentrationMgPerMl(
  drugMg: number,
  volumeMl: number,
): number {
  if (volumeMl <= 0) return 0
  return drugMg / volumeMl
}

export function convertConcentration(
  valueMgPerMl: number,
  target: ConcentrationUnit,
): number {
  switch (target) {
    case 'mg/mL':
      return valueMgPerMl
    case 'µg/mL':
      return valueMgPerMl * 1000
    case 'mg/L':
      return valueMgPerMl * 1000
    default:
      return valueMgPerMl
  }
}

export function volumeForTargetConcentration(
  drugMg: number,
  targetConcMgPerMl: number,
): number {
  if (targetConcMgPerMl <= 0) return 0
  return drugMg / targetConcMgPerMl
}

export interface DilutionBreakdown {
  concentrationMgPerMl: number
  displayUnit: ConcentrationUnit
  displayValue: number
  formula: string
  substitution: string
  steps: string[]
}

export function buildDilutionBreakdown(
  drugMg: number,
  finalVolumeMl: number,
  displayUnit: ConcentrationUnit,
): DilutionBreakdown {
  const c = concentrationMgPerMl(drugMg, finalVolumeMl)
  const displayValue = convertConcentration(c, displayUnit)
  const unitStr =
    displayUnit === 'mg/mL'
      ? 'mg/mL'
      : displayUnit === 'µg/mL'
        ? 'µg/mL'
        : 'mg/L'

  return {
    concentrationMgPerMl: c,
    displayUnit,
    displayValue,
    formula: 'Concentration = Drug quantity (mg) ÷ Final volume (mL)',
    substitution: `${drugMg} ÷ ${finalVolumeMl}`,
    steps: [
      `${drugMg} mg ÷ ${finalVolumeMl} mL = ${c.toFixed(4)} mg/mL`,
      displayUnit !== 'mg/mL'
        ? `Converted: ${displayValue.toFixed(4)} ${unitStr}`
        : `Result: ${c.toFixed(4)} mg/mL`,
    ],
  }
}