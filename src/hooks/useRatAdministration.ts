import { useEffect, useMemo } from 'react'
import { buildGroupAdminSummary, resolveFormulationConcentration } from '../calculations/ratAdministration'
import { useActiveLabSession } from './useActiveLabSession'
import { useExperimentStore } from '../store/experimentStore'

/** Live chain: dilution → concentration → per-rat dose → volume */
export function useRatAdministration() {
  const { activeGroup, activeAnimals } = useActiveLabSession()
  const dilution = useExperimentStore((s) => s.dilution)
  const updateGroup = useExperimentStore((s) => s.updateGroup)

  const concentration = useMemo(() => {
    if (!activeGroup) return null
    return resolveFormulationConcentration(dilution, activeGroup)
  }, [activeGroup, dilution])

  const summary = useMemo(() => {
    if (!activeGroup || activeGroup.isControl) return null
    return buildGroupAdminSummary(activeAnimals, activeGroup, dilution)
  }, [activeAnimals, activeGroup, dilution])

  // Auto-transfer dilution concentration to verified label when protocol is confirmed
  useEffect(() => {
    if (!activeGroup?.formulationVerified || !concentration?.fromDilution) return
    if (concentration.mgPerMl <= 0) return
    const current = activeGroup.verifiedInjectableConcentration ?? 0
    if (Math.abs(current - concentration.mgPerMl) < 0.0001) return
    updateGroup(activeGroup.id, {
      verifiedInjectableConcentration: concentration.mgPerMl,
      verifiedInjectableUnit: 'mg/mL',
    })
  }, [
    activeGroup?.id,
    activeGroup?.formulationVerified,
    concentration?.mgPerMl,
    concentration?.fromDilution,
    updateGroup,
  ])

  return {
    activeGroup,
    activeAnimals,
    dilution,
    concentration,
    summary,
  }
}