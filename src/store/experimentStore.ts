import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Animal,
  DilutionInputs,
  OralSolutionInputs,
  ExperimentState,
  ObservationRow,
  TreatmentGroup,
} from '../types/experiment'
import { analyzeTablets, powderForActiveDrug } from '../calculations/tablet'
import { createDefaultExperiment } from '../data/defaultExperiment'
import {
  LAB_STEP,
  workflowStepsForGroup,
} from '../utils/sessionWorkflow'

interface ExperimentActions {
  resetToDefault: () => void
  setActiveGroup: (groupId: string) => void
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  updateMeta: (name: string) => void
  updateGroup: (id: string, patch: Partial<TreatmentGroup>) => void
  addGroup: () => void
  removeGroup: (id: string) => void
  addAnimal: (animal: Animal) => void
  updateAnimal: (id: string, patch: Partial<Animal>) => void
  removeAnimal: (id: string) => void
  setDilution: (patch: Partial<DilutionInputs>) => void
  setOralSolution: (patch: Partial<OralSolutionInputs>) => void
  setPowderTarget: (groupId: string, requiredActiveMg: number) => void
  setObservations: (rows: ObservationRow[]) => void
  updateObservation: (id: string, patch: Partial<ObservationRow>) => void
  syncObservationsFromAnimals: () => void
}

export type ExperimentStore = ExperimentState & ExperimentActions

function getWorkflowState(get: () => ExperimentStore) {
  const { groups, activeGroupId } = get()
  const group = groups.find((g) => g.id === activeGroupId) ?? null
  const workflow = workflowStepsForGroup(group)
  return { group, workflow }
}

function applyGroupSessionDefaults(
  group: TreatmentGroup,
  prev: ExperimentState,
): Partial<ExperimentState> {
  const patch: Partial<ExperimentState> = {
    activeGroupId: group.id,
    powderTargetGroupId: group.id,
  }

  if (group.notebookConcentration) {
    patch.dilution = {
      ...prev.dilution,
      drugQuantityMg: group.standardDose * 20,
      finalVolumeMl: prev.dilution.finalVolumeMl || 60,
      preparationContext: group.formulationVerified
        ? 'verified_injectable'
        : 'mathematical',
    }
  }

  if (group.tabletStrengthMg && group.tabletCount) {
    const totalActive = group.tabletStrengthMg * group.tabletCount
    patch.dilution = {
      ...(patch.dilution ?? prev.dilution),
      drugQuantityMg: totalActive,
      preparationContext: 'oral_tablet',
    }
    if (group.route === 'oral') {
      const requiredActive = prev.powderRequiredActiveMg
      const tablet = analyzeTablets(
        group.tabletStrengthMg,
        group.tabletCount ?? 0,
        group.measuredPowderMg ?? 0,
      )
      const equiv = powderForActiveDrug(
        requiredActive,
        tablet.totalActiveMg,
        tablet.measuredPowderMg,
      )
      patch.oralSolution = {
        ...prev.oralSolution,
        activeDrugMg: requiredActive,
        powderMassAddedMg: equiv.requiredPowderMg,
        vehicleVolumeMl: 1,
        vehicleLabel: prev.oralSolution.vehicleLabel || 'water',
      }
    }
  }

  return patch
}

export const useExperimentStore = create<ExperimentStore>()(
  persist(
    (set, get) => ({
      ...createDefaultExperiment(),

      resetToDefault: () => set(createDefaultExperiment()),

      setActiveGroup: (groupId) =>
        set((s) => {
          const group = s.groups.find((g) => g.id === groupId)
          if (!group) return s
          const session = applyGroupSessionDefaults(group, s)
          const workflow = workflowStepsForGroup(group)
          return {
            ...session,
            currentStep: workflow[0] ?? LAB_STEP.SETUP,
            meta: { ...s.meta, updatedAt: new Date().toISOString() },
          }
        }),

      setStep: (step) => {
        const { workflow } = getWorkflowState(get)
        if (workflow.includes(step)) set({ currentStep: step })
      },

      nextStep: () => {
        const { currentStep } = get()
        const { workflow } = getWorkflowState(get)
        const idx = workflow.indexOf(currentStep)
        if (idx >= 0 && idx < workflow.length - 1) {
          set({ currentStep: workflow[idx + 1] })
        }
      },

      prevStep: () => {
        const { currentStep } = get()
        const { workflow } = getWorkflowState(get)
        const idx = workflow.indexOf(currentStep)
        if (idx > 0) set({ currentStep: workflow[idx - 1] })
      },

      updateMeta: (name) =>
        set((s) => ({
          meta: { ...s.meta, name, updatedAt: new Date().toISOString() },
        })),

      updateGroup: (id, patch) =>
        set((s) => ({
          groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
          meta: { ...s.meta, updatedAt: new Date().toISOString() },
        })),

      addGroup: () =>
        set((s) => {
          const id = crypto.randomUUID()
          const group: TreatmentGroup = {
            id,
            name: `Group ${s.groups.length + 1} — New drug`,
            drugName: 'New drug',
            drugCategory: 'Uncategorized',
            isControl: false,
            standardDose: 1,
            doseUnit: 'mg/kg',
            route: 'oral',
            formulationVerified: false,
          }
          return {
            groups: [...s.groups, group],
            meta: { ...s.meta, updatedAt: new Date().toISOString() },
          }
        }),

      removeGroup: (id) =>
        set((s) => {
          const target = s.groups.find((g) => g.id === id)
          if (!target || target.isControl) return s
          if (s.animals.some((a) => a.groupId === id)) return s
          return {
            groups: s.groups.filter((g) => g.id !== id),
            meta: { ...s.meta, updatedAt: new Date().toISOString() },
          }
        }),

      addAnimal: (animal) =>
        set((s) => ({
          animals: [...s.animals, animal],
          meta: { ...s.meta, updatedAt: new Date().toISOString() },
        })),

      updateAnimal: (id, patch) =>
        set((s) => ({
          animals: s.animals.map((a) =>
            a.id === id ? { ...a, ...patch } : a,
          ),
          meta: { ...s.meta, updatedAt: new Date().toISOString() },
        })),

      removeAnimal: (id) =>
        set((s) => ({
          animals: s.animals.filter((a) => a.id !== id),
          meta: { ...s.meta, updatedAt: new Date().toISOString() },
        })),

      setDilution: (patch) =>
        set((s) => ({ dilution: { ...s.dilution, ...patch } })),

      setOralSolution: (patch) =>
        set((s) => ({ oralSolution: { ...s.oralSolution, ...patch } })),

      setPowderTarget: (groupId, requiredActiveMg) =>
        set((s) => {
          const group = s.groups.find((g) => g.id === groupId)
          let oralSolution = s.oralSolution
          if (
            group?.route === 'oral' &&
            (s.activeGroupId === groupId || s.powderTargetGroupId === groupId)
          ) {
            const tablet = analyzeTablets(
              group.tabletStrengthMg ?? 0,
              group.tabletCount ?? 0,
              group.measuredPowderMg ?? 0,
            )
            const equiv = powderForActiveDrug(
              requiredActiveMg,
              tablet.totalActiveMg,
              tablet.measuredPowderMg,
            )
            oralSolution = {
              ...s.oralSolution,
              activeDrugMg: requiredActiveMg,
              powderMassAddedMg: equiv.requiredPowderMg,
            }
          }
          return {
            powderTargetGroupId: groupId,
            powderRequiredActiveMg: requiredActiveMg,
            oralSolution,
          }
        }),

      setObservations: (rows) => set({ observations: rows }),

      updateObservation: (id, patch) =>
        set((s) => ({
          observations: s.observations.map((r) =>
            r.id === id ? { ...r, ...patch } : r,
          ),
        })),

      syncObservationsFromAnimals: () => {
        const { animals, groups, observations, activeGroupId } = get()
        const scope = activeGroupId
          ? animals.filter((a) => a.groupId === activeGroupId)
          : animals
        const byAnimalId = new Map(observations.map((o) => [o.animalId, o]))
        const next: ObservationRow[] = scope.map((animal) => {
          const group = groups.find((g) => g.id === animal.groupId)
          const existing = byAnimalId.get(animal.animalId)
          const weightG =
            animal.weightUnit === 'kg' ? animal.weight * 1000 : animal.weight
          return (
            existing ?? {
              id: crypto.randomUUID(),
              drug: group?.drugName ?? '',
              animalId: animal.animalId,
              bodyWeightG: weightG,
              doseMg: 0,
              theoreticalVolumeMl: null,
              timeOnset: '',
              timeRecovery: '',
              remarks: '',
              groupName: group?.name ?? '',
            }
          )
        })
        set({ observations: next })
      },
    }),
    {
      name: 'pharma-lab-experiment',
      merge: (persisted, current) => {
        const merged = {
          ...current,
          ...(persisted as Partial<ExperimentState>),
        }
        const vol = merged.oralSolution?.vehicleVolumeMl
        if (vol != null && vol !== 1 && [30, 36, 60].includes(vol)) {
          merged.oralSolution = {
            ...merged.oralSolution,
            vehicleVolumeMl: 1,
          }
        }
        return merged
      },
      partialize: (s) => ({
        meta: s.meta,
        groups: s.groups,
        animals: s.animals,
        activeGroupId: s.activeGroupId,
        dilution: s.dilution,
        oralSolution: s.oralSolution,
        observations: s.observations,
        currentStep: s.currentStep,
        powderTargetGroupId: s.powderTargetGroupId,
        powderRequiredActiveMg: s.powderRequiredActiveMg,
      }),
    },
  ),
)