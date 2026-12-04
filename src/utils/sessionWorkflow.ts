import type { TreatmentGroup } from '../types/experiment'
import { STEP_LABELS } from '../types/experiment'

export const LAB_STEP = {
  SETUP: 0,
  WEIGHTS: 1,
  DOSE: 2,
  TABLET: 3,
  POWDER: 4,
  ORAL_SOLUTION: 5,
  ORAL_PER_RAT: 6,
  DILUTION: 7,
  ADMIN: 8,
  OBS: 9,
  SUMMARY: 10,
} as const

export function workflowStepsForGroup(
  group: TreatmentGroup | null | undefined,
): number[] {
  if (!group) return [LAB_STEP.SETUP]

  if (group.isControl) {
    return [
      LAB_STEP.SETUP,
      LAB_STEP.WEIGHTS,
      LAB_STEP.DOSE,
      LAB_STEP.OBS,
      LAB_STEP.SUMMARY,
    ]
  }

  const hasTablet =
    (group.tabletStrengthMg ?? 0) > 0 && (group.measuredPowderMg ?? 0) > 0
  const isOralTablet = hasTablet && group.route === 'oral'
  const hasInjectablePrep =
    group.route === 'IP' &&
    group.formulationVerified &&
    (group.verifiedInjectableConcentration ?? 0) > 0
  const hasNotebookConc = (group.notebookConcentration ?? 0) > 0

  const steps: number[] = [
    LAB_STEP.SETUP,
    LAB_STEP.WEIGHTS,
    LAB_STEP.DOSE,
  ]

  if (hasTablet) {
    steps.push(LAB_STEP.TABLET, LAB_STEP.POWDER)
  }

  if (isOralTablet) {
    steps.push(LAB_STEP.ORAL_SOLUTION, LAB_STEP.ORAL_PER_RAT)
  }

  if (hasInjectablePrep || hasNotebookConc) {
    steps.push(LAB_STEP.DILUTION, LAB_STEP.ADMIN)
  } else if (
    (group.route === 'IP' || group.route === 'IV') &&
    !isOralTablet
  ) {
    steps.push(LAB_STEP.ADMIN)
  }

  steps.push(LAB_STEP.OBS, LAB_STEP.SUMMARY)
  return steps
}

export function labelForStep(stepIndex: number): string {
  return STEP_LABELS[stepIndex] ?? 'Step'
}

export function stationSubtitle(stepIndex: number): string {
  const map: Record<number, string> = {
    0: 'Compound intake · assign protocol',
    1: 'Weighing bay · record body mass',
    2: 'Calculation hood · mg/kg dosing',
    3: 'Tableting bench · balance & mortar',
    4: 'Powder hood · API equivalence',
    5: 'Mixing flask · drug + vehicle',
    6: 'Dosing desk · mL per rat (oral)',
    7: 'Dilution station · theoretical conc.',
    8: 'Syringe bench · rat dose & volume chain',
    9: 'Observation room · record findings',
    10: 'Archivist desk · session report',
  }
  return map[stepIndex] ?? 'Laboratory station'
}