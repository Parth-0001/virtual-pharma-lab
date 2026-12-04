import type { Animal, DoseUnit, TreatmentGroup } from '../types/experiment'
import { finiteNum } from '../utils/numbers'

export interface DoseCalcStep {
  animalId: string
  weightKg: number
  weightDisplay: string
  standardDose: number
  doseUnit: DoseUnit
  formula: string
  substitution: string
  steps: string[]
  resultMg: number
}

export function weightToKg(weight: number, unit: 'g' | 'kg'): number {
  const w = finiteNum(weight)
  return unit === 'kg' ? w : w / 1000
}

export function calculateAnimalDoseMg(
  standardDose: number,
  doseUnit: DoseUnit,
  weight: number,
  weightUnit: 'g' | 'kg',
): number {
  const kg = weightToKg(weight, weightUnit)
  const d = finiteNum(standardDose)
  if (doseUnit === 'µg/kg') {
    return (d * kg) / 1000
  }
  // mg/kg and mg/kg/day treated as mg/kg for acute dose lab
  return d * kg
}

export function buildDoseCalculation(
  animal: Animal,
  group: TreatmentGroup,
): DoseCalcStep {
  const kg = weightToKg(animal.weight, animal.weightUnit)
  const wDisplay =
    animal.weightUnit === 'g'
      ? `${animal.weight} g`
      : `${animal.weight} kg`

  if (group.isControl) {
    return {
      animalId: animal.animalId,
      weightKg: kg,
      weightDisplay: wDisplay,
      standardDose: 0,
      doseUnit: group.doseUnit,
      formula: 'Control — no test drug administered',
      substitution: '—',
      steps: ['Saline or vehicle per protocol'],
      resultMg: 0,
    }
  }

  const resultMg = finiteNum(
    calculateAnimalDoseMg(
      group.standardDose,
      group.doseUnit,
      animal.weight,
      animal.weightUnit,
    ),
  )

  const unitLabel = group.doseUnit === 'µg/kg' ? 'µg/kg' : 'mg/kg'
  let formula: string
  let substitution: string
  let steps: string[]

  if (animal.weightUnit === 'g') {
    formula = `Drug (mg) = Standard dose (${unitLabel}) × Weight (g) ÷ 1000`
    substitution = `${group.standardDose} × ${animal.weight} ÷ 1000`
    steps = [
      `Multiply standard dose by weight: ${group.standardDose} × ${animal.weight} = ${(group.standardDose * animal.weight).toFixed(2)}`,
      `Divide by 1000 to convert grams to kg basis: ${(group.standardDose * animal.weight).toFixed(2)} ÷ 1000 = ${resultMg.toFixed(4)} mg`,
    ]
  } else {
    formula = `Drug (mg) = Standard dose (${unitLabel}) × Weight (kg)`
    substitution = `${group.standardDose} × ${kg}`
    steps = [
      `${group.standardDose} × ${kg} = ${resultMg.toFixed(4)} mg`,
    ]
  }

  return {
    animalId: animal.animalId,
    weightKg: kg,
    weightDisplay: wDisplay,
    standardDose: group.standardDose,
    doseUnit: group.doseUnit,
    formula,
    substitution,
    steps,
    resultMg,
  }
}