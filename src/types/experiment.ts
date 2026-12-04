export type WeightUnit = 'g' | 'kg'
export type DoseUnit = 'mg/kg' | 'µg/kg' | 'mg/kg/day'
export type RouteOfAdmin = 'IP' | 'oral' | 'IV' | 'SC' | 'IM' | 'other'
export type ConcentrationUnit = 'mg/mL' | 'µg/mL' | 'mg/L'

export interface Animal {
  id: string
  animalId: string
  weight: number
  weightUnit: WeightUnit
  groupId: string
}

export interface TreatmentGroup {
  id: string
  name: string
  drugName: string
  drugCategory: string
  isControl: boolean
  standardDose: number
  doseUnit: DoseUnit
  route: RouteOfAdmin
  notebookConcentration?: number
  concentrationUnit?: ConcentrationUnit
  tabletStrengthMg?: number
  tabletCount?: number
  measuredPowderMg?: number
  verifiedInjectableConcentration?: number
  verifiedInjectableUnit?: ConcentrationUnit
  formulationVerified: boolean
}

export interface ExperimentMeta {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface DilutionInputs {
  drugQuantityMg: number
  initialVolumeMl: number
  finalVolumeMl: number
  concentrationUnit: ConcentrationUnit
  preparationContext: 'mathematical' | 'oral_tablet' | 'verified_injectable'
}

/** Oral practical: crushed tablet / drug + water → stock solution */
export interface OralSolutionInputs {
  /** Active drug mass dissolved in the vessel (mg API) */
  activeDrugMg: number
  /** Crushed tablet powder mass added (includes excipients) */
  powderMassAddedMg: number
  /** Vehicle volume e.g. water (mL) */
  vehicleVolumeMl: number
  vehicleLabel: string
}

export interface ObservationRow {
  id: string
  drug: string
  animalId: string
  bodyWeightG: number
  doseMg: number
  theoreticalVolumeMl: number | null
  timeOnset: string
  timeRecovery: string
  remarks: string
  groupName: string
}

export interface ExperimentState {
  meta: ExperimentMeta
  groups: TreatmentGroup[]
  animals: Animal[]
  activeGroupId: string | null
  dilution: DilutionInputs
  oralSolution: OralSolutionInputs
  observations: ObservationRow[]
  currentStep: number
  powderTargetGroupId: string
  powderRequiredActiveMg: number
}

export const STEP_LABELS = [
  'Experiment Setup',
  'Animal Weights',
  'Dose Calculation',
  'Tablet Weighing',
  'Powder Equivalence',
  'Prepare Oral Solution',
  'Solution per Rat',
  'Concentration & Dilution',
  'Rat Dose & Volume',
  'Observations',
  'Summary',
] as const

export const TOTAL_STEPS = STEP_LABELS.length