import type { ExperimentState } from '../types/experiment'

const gid = {
  control: 'grp-control',
  diazepam: 'grp-diazepam',
  pheno: 'grp-pheno',
}

function makeAnimal(
  id: string,
  animalId: string,
  weight: number,
  groupId: string,
): ExperimentState['animals'][0] {
  return { id, animalId, weight, weightUnit: 'g', groupId }
}

export function createDefaultExperiment(): ExperimentState {
  const now = new Date().toISOString()
  return {
    meta: {
      id: crypto.randomUUID(),
      name: 'Study of the effects of Diazepam and Phenobarbitone Sodium in rats',
      createdAt: now,
      updatedAt: now,
    },
    groups: [
      {
        id: gid.control,
        name: 'Group 1 — Saline control',
        drugName: 'Normal saline',
        drugCategory: 'Control vehicle',
        isControl: true,
        standardDose: 0,
        doseUnit: 'mg/kg',
        route: 'IP',
        formulationVerified: false,
      },
      {
        id: gid.diazepam,
        name: 'Group 2 — Diazepam',
        drugName: 'Diazepam',
        drugCategory: 'Benzodiazepine',
        isControl: false,
        standardDose: 3,
        doseUnit: 'mg/kg',
        route: 'IP',
        notebookConcentration: 5,
        concentrationUnit: 'mg/mL',
        formulationVerified: true,
        verifiedInjectableConcentration: 5,
        verifiedInjectableUnit: 'mg/mL',
      },
      {
        id: gid.pheno,
        name: 'Group 3 — Phenobarbitone Sodium',
        drugName: 'Phenobarbitone Sodium',
        drugCategory: 'Barbiturate',
        isControl: false,
        standardDose: 150,
        doseUnit: 'mg/kg',
        route: 'oral',
        tabletStrengthMg: 30,
        tabletCount: 10,
        measuredPowderMg: 354,
        formulationVerified: false,
      },
    ],
    animals: [
      makeAnimal('a1', 'C1', 260, gid.control),
      makeAnimal('a2', 'C2', 300, gid.control),
      makeAnimal('a3', 'C3', 270, gid.control),
      makeAnimal('a4', 'D1', 260, gid.diazepam),
      makeAnimal('a5', 'D2', 300, gid.diazepam),
      makeAnimal('a6', 'D3', 270, gid.diazepam),
      makeAnimal('a7', 'P1', 280, gid.pheno),
      makeAnimal('a8', 'P2', 280, gid.pheno),
      makeAnimal('a9', 'P3', 250, gid.pheno),
    ],
    dilution: {
      drugQuantityMg: 300,
      initialVolumeMl: 0,
      finalVolumeMl: 60,
      concentrationUnit: 'mg/mL',
      preparationContext: 'mathematical',
    },
    oralSolution: {
      activeDrugMg: 100,
      powderMassAddedMg: 118,
      vehicleVolumeMl: 1,
      vehicleLabel: 'water',
    },
    observations: [],
    activeGroupId: null,
    currentStep: 0,
    powderTargetGroupId: gid.pheno,
    powderRequiredActiveMg: 100,
  }
}