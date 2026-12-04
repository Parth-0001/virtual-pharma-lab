import { buildDilutionBreakdown } from './concentration'
import { buildDoseCalculation, weightToKg } from './dose'
import type { Animal, DilutionInputs, TreatmentGroup } from '../types/experiment'

export interface ResolvedConcentration {
  mgPerMl: number
  /** From dilution station drug ÷ final volume */
  fromDilution: boolean
  displayLabel: string
}

export function resolveFormulationConcentration(
  dilution: DilutionInputs,
  group: TreatmentGroup,
): ResolvedConcentration {
  const breakdown = buildDilutionBreakdown(
    dilution.drugQuantityMg,
    dilution.finalVolumeMl,
    'mg/mL',
  )

  if (dilution.finalVolumeMl > 0 && dilution.drugQuantityMg >= 0) {
    return {
      mgPerMl: breakdown.concentrationMgPerMl,
      fromDilution: true,
      displayLabel: `${breakdown.concentrationMgPerMl.toFixed(4)} mg/mL (from dilution)`,
    }
  }

  const manual = group.verifiedInjectableConcentration ?? 0
  return {
    mgPerMl: manual,
    fromDilution: false,
    displayLabel:
      manual > 0
        ? `${manual} mg/mL (verified label)`
        : '— (set dilution or verified concentration)',
  }
}

export interface RatAdministrationResult {
  animalId: string
  groupName: string
  drugName: string
  weightDisplay: string
  weightKg: number
  standardDose: number
  doseUnit: string
  requiredDrugMg: number
  concentrationMgPerMl: number
  concentrationLabel: string
  volumeMl: number | null
  volumePermitted: boolean
  educationalVolumeMl: number | null
  doseSteps: string[]
  volumeSteps: string[]
  exampleNarrative: string[]
  doseFormula: string
  doseSubstitution: string
  volumeFormula: string
  volumeSubstitution: string
}

export function buildRatAdministration(
  animal: Animal,
  group: TreatmentGroup,
  dilution: DilutionInputs,
): RatAdministrationResult {
  const doseCalc = buildDoseCalculation(animal, group)
  const conc = resolveFormulationConcentration(dilution, group)
  const verifiedInjectable =
    group.formulationVerified &&
    !group.isControl &&
    (group.route === 'IP' || group.route === 'IV' || group.route === 'SC' || group.route === 'IM') &&
    conc.mgPerMl > 0 &&
    dilution.preparationContext !== 'oral_tablet'

  const isTabletUnverified =
    dilution.preparationContext === 'oral_tablet' ||
    ((group.tabletStrengthMg ?? 0) > 0 && !group.formulationVerified)

  const educationalVolume =
    conc.mgPerMl > 0 && doseCalc.resultMg > 0
      ? doseCalc.resultMg / conc.mgPerMl
      : null

  let volumeMl: number | null = null
  let volumePermitted = false
  const volumeSteps: string[] = []

  if (verifiedInjectable) {
    volumeMl = educationalVolume
    volumePermitted = true
    volumeSteps.push(
      `Theoretical volume = ${doseCalc.resultMg.toFixed(4)} mg ÷ ${conc.mgPerMl.toFixed(4)} mg/mL`,
      `= ${(volumeMl ?? 0).toFixed(4)} mL`,
    )
  } else if (isTabletUnverified && educationalVolume != null) {
    volumeSteps.push(
      'Formulation not verified for injection — volume shown for classroom math only.',
      `If concentration were applied (not for use): ${doseCalc.resultMg.toFixed(4)} ÷ ${conc.mgPerMl.toFixed(4)} = ${educationalVolume.toFixed(4)} mL`,
    )
  }

  const D = group.standardDose
  const W =
    animal.weightUnit === 'g' ? animal.weight : animal.weight * 1000
  const C = conc.mgPerMl

  const exampleNarrative = [
    `Given: standard dose D = ${D} mg/kg, weight W = ${W} g, concentration C = ${C.toFixed(4)} mg/mL.`,
    `Step 1 — Required drug = D × W / 1000 = ${D} × ${W} / 1000 = ${doseCalc.resultMg.toFixed(4)} mg.`,
    `Step 2 — Theoretical volume = (${D} × ${W} / 1000) / C = ${doseCalc.resultMg.toFixed(4)} / ${C.toFixed(4)} = ${educationalVolume != null ? educationalVolume.toFixed(4) : '—'} mL.`,
  ]

  return {
    animalId: animal.animalId,
    groupName: group.name,
    drugName: group.drugName,
    weightDisplay: doseCalc.weightDisplay,
    weightKg: weightToKg(animal.weight, animal.weightUnit),
    standardDose: group.standardDose,
    doseUnit: group.doseUnit,
    requiredDrugMg: doseCalc.resultMg,
    concentrationMgPerMl: conc.mgPerMl,
    concentrationLabel: conc.displayLabel,
    volumeMl: volumePermitted ? volumeMl : null,
    volumePermitted,
    educationalVolumeMl: educationalVolume,
    doseSteps: doseCalc.steps,
    volumeSteps,
    exampleNarrative,
    doseFormula: doseCalc.formula,
    doseSubstitution: doseCalc.substitution,
    volumeFormula: 'Theoretical volume (mL) = Required drug (mg) ÷ Concentration (mg/mL)',
    volumeSubstitution:
      conc.mgPerMl > 0
        ? `${doseCalc.resultMg.toFixed(4)} ÷ ${conc.mgPerMl.toFixed(4)}`
        : '—',
  }
}

export interface GroupAdminSummary {
  rows: RatAdministrationResult[]
  totalDrugMg: number
  totalVolumeMl: number
  totalVolumePermitted: boolean
  averageWeightG: number
  averageDoseMg: number
}

export function buildGroupAdminSummary(
  animals: Animal[],
  group: TreatmentGroup,
  dilution: DilutionInputs,
): GroupAdminSummary {
  const rows = animals.map((a) => buildRatAdministration(a, group, dilution))
  const totalDrugMg = rows.reduce((s, r) => s + r.requiredDrugMg, 0)
  const anyPermitted = rows.some((r) => r.volumePermitted)
  const totalVolumeMl = rows.reduce(
    (s, r) => s + (r.volumeMl ?? 0),
    0,
  )
  const weightsG = animals.map((a) =>
    a.weightUnit === 'kg' ? a.weight * 1000 : a.weight,
  )
  const averageWeightG =
    weightsG.length > 0
      ? weightsG.reduce((a, b) => a + b, 0) / weightsG.length
      : 0
  const averageDoseMg =
    rows.length > 0 ? totalDrugMg / rows.length : 0

  return {
    rows,
    totalDrugMg,
    totalVolumeMl,
    totalVolumePermitted: anyPermitted,
    averageWeightG,
    averageDoseMg,
  }
}