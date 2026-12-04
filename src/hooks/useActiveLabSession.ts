import { useMemo } from 'react'
import { useExperimentStore } from '../store/experimentStore'
import type { Animal, TreatmentGroup } from '../types/experiment'
import {
  labelForStep,
  stationSubtitle,
  workflowStepsForGroup,
} from '../utils/sessionWorkflow'

export function useActiveLabSession() {
  const activeGroupId = useExperimentStore((s) => s.activeGroupId ?? null)
  const groups = useExperimentStore((s) => s.groups)
  const animals = useExperimentStore((s) => s.animals)
  const currentStep = useExperimentStore((s) => s.currentStep)

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeGroupId) ?? null,
    [groups, activeGroupId],
  )

  const activeAnimals = useMemo(
    () =>
      activeGroupId
        ? animals.filter((a) => a.groupId === activeGroupId)
        : [],
    [animals, activeGroupId],
  )

  const workflowSteps = useMemo(
    () => workflowStepsForGroup(activeGroup),
    [activeGroup],
  )

  const workflowPosition =
    workflowSteps.indexOf(currentStep) >= 0
      ? workflowSteps.indexOf(currentStep) + 1
      : 1

  const sessionReady = Boolean(activeGroupId && activeGroup)

  return {
    activeGroupId,
    activeGroup,
    activeAnimals,
    workflowSteps,
    workflowPosition,
    workflowTotal: workflowSteps.length,
    stepLabel: labelForStep(currentStep),
    stationSubtitle: stationSubtitle(currentStep),
    sessionReady,
    allGroups: groups,
  }
}

export function useActiveGroup(): TreatmentGroup | null {
  return useActiveLabSession().activeGroup
}

export function useActiveAnimals(): Animal[] {
  return useActiveLabSession().activeAnimals
}