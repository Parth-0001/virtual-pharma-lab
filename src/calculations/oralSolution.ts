import { buildDoseCalculation } from './dose'
import { analyzeTablets, powderForActiveDrug } from './tablet'
import type { Animal, OralSolutionInputs, TreatmentGroup } from '../types/experiment'

export function oralSolutionConcentrationMgPerMl(
  activeDrugMg: number,
  vehicleVolumeMl: number,
): number {
  if (vehicleVolumeMl <= 0) return 0
  return activeDrugMg / vehicleVolumeMl
}

export interface OralSolutionPrep {
  activeDrugMg: number
  powderMassAddedMg: number
  vehicleVolumeMl: number
  vehicleLabel: string
  concentrationMgPerMl: number
  powderEquivalentMg: number
  totalBatchActiveMg: number
  totalBatchPowderMg: number
  formula: string
  substitution: string
  steps: string[]
}

export function buildOralSolutionPrep(
  oral: OralSolutionInputs,
  group: TreatmentGroup,
): OralSolutionPrep {
  const c = oralSolutionConcentrationMgPerMl(
    oral.activeDrugMg,
    oral.vehicleVolumeMl,
  )
  const tablet = analyzeTablets(
    group.tabletStrengthMg ?? 0,
    group.tabletCount ?? 0,
    group.measuredPowderMg ?? 0,
  )
  const equiv = powderForActiveDrug(
    oral.activeDrugMg,
    tablet.totalActiveMg,
    tablet.measuredPowderMg,
  )

  return {
    activeDrugMg: oral.activeDrugMg,
    powderMassAddedMg: oral.powderMassAddedMg,
    vehicleVolumeMl: oral.vehicleVolumeMl,
    vehicleLabel: oral.vehicleLabel,
    concentrationMgPerMl: c,
    powderEquivalentMg: equiv.requiredPowderMg,
    totalBatchActiveMg: tablet.totalActiveMg,
    totalBatchPowderMg: tablet.measuredPowderMg,
    formula:
      'Solution concentration (mg/mL) = Active drug in solution (mg) ÷ Vehicle volume (mL)',
    substitution: `${oral.activeDrugMg} ÷ ${oral.vehicleVolumeMl}`,
    steps: [
      `Dissolve ${oral.activeDrugMg} mg active drug (≈ ${equiv.requiredPowderMg.toFixed(2)} mg crushed powder including excipients) in ${oral.vehicleVolumeMl} mL ${oral.vehicleLabel}.`,
      `Concentration = ${oral.activeDrugMg} ÷ ${oral.vehicleVolumeMl} = ${c.toFixed(4)} mg/mL active drug.`,
    ],
  }
}

export interface OralRatSolutionDose {
  animalId: string
  weightDisplay: string
  standardDose: number
  doseUnit: string
  requiredDrugMg: number
  solutionConcentrationMgPerMl: number
  solutionVolumeMl: number
  doseFormula: string
  doseSubstitution: string
  volumeFormula: string
  volumeSubstitution: string
  steps: string[]
}

export function buildOralRatSolutionDose(
  animal: Animal,
  group: TreatmentGroup,
  oral: OralSolutionInputs,
): OralRatSolutionDose {
  const dose = buildDoseCalculation(animal, group)
  const c = oralSolutionConcentrationMgPerMl(
    oral.activeDrugMg,
    oral.vehicleVolumeMl,
  )
  const vol = c > 0 ? dose.resultMg / c : 0

  return {
    animalId: animal.animalId,
    weightDisplay: dose.weightDisplay,
    standardDose: group.standardDose,
    doseUnit: group.doseUnit,
    requiredDrugMg: dose.resultMg,
    solutionConcentrationMgPerMl: c,
    solutionVolumeMl: vol,
    doseFormula: dose.formula,
    doseSubstitution: dose.substitution,
    volumeFormula:
      'Solution volume (mL) = Required active drug (mg) ÷ Solution concentration (mg/mL)',
    volumeSubstitution:
      c > 0 ? `${dose.resultMg.toFixed(4)} ÷ ${c.toFixed(4)}` : '—',
    steps: [
      ...dose.steps,
      `Solution concentration from mixing step: ${c.toFixed(4)} mg/mL`,
      `Volume of solution for this rat = ${dose.resultMg.toFixed(4)} ÷ ${c.toFixed(4)} = ${vol.toFixed(4)} mL`,
    ],
  }
}

export interface OralGroupSolutionSummary {
  rats: OralRatSolutionDose[]
  totalDrugMg: number
  totalSolutionMl: number
  averageWeightG: number
  averageDoseMg: number
  concentrationMgPerMl: number
}

export function buildOralGroupSolutionSummary(
  animals: Animal[],
  group: TreatmentGroup,
  oral: OralSolutionInputs,
): OralGroupSolutionSummary {
  const rats = animals.map((a) => buildOralRatSolutionDose(a, group, oral))
  const c = oralSolutionConcentrationMgPerMl(
    oral.activeDrugMg,
    oral.vehicleVolumeMl,
  )
  const weightsG = animals.map((a) =>
    a.weightUnit === 'kg' ? a.weight * 1000 : a.weight,
  )
  return {
    rats,
    totalDrugMg: rats.reduce((s, r) => s + r.requiredDrugMg, 0),
    totalSolutionMl: rats.reduce((s, r) => s + r.solutionVolumeMl, 0),
    averageWeightG:
      weightsG.length > 0
        ? weightsG.reduce((a, b) => a + b, 0) / weightsG.length
        : 0,
    averageDoseMg:
      rats.length > 0
        ? rats.reduce((s, r) => s + r.requiredDrugMg, 0) / rats.length
        : 0,
    concentrationMgPerMl: c,
  }
}