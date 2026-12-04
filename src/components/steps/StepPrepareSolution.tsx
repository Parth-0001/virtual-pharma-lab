import { useEffect, useMemo } from 'react'
import { buildOralSolutionPrep } from '../../calculations/oralSolution'
import { analyzeTablets, powderForActiveDrug } from '../../calculations/tablet'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { OralSolutionBeaker } from '../lab/OralSolutionBeaker'
import { Card } from '../ui/Card'
import { CalcBlock, FieldLabel, TextInput } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepPrepareSolution() {
  const { activeGroup } = useActiveLabSession()
  const oral = useExperimentStore((s) => s.oralSolution)
  const powderRequiredActiveMg = useExperimentStore(
    (s) => s.powderRequiredActiveMg,
  )
  const setOralSolution = useExperimentStore((s) => s.setOralSolution)

  useEffect(() => {
    if (!activeGroup || activeGroup.route !== 'oral') return
    const tablet = analyzeTablets(
      activeGroup.tabletStrengthMg ?? 0,
      activeGroup.tabletCount ?? 0,
      activeGroup.measuredPowderMg ?? 0,
    )
    const equiv = powderForActiveDrug(
      powderRequiredActiveMg,
      tablet.totalActiveMg,
      tablet.measuredPowderMg,
    )
    setOralSolution({
      activeDrugMg: powderRequiredActiveMg,
      powderMassAddedMg: equiv.requiredPowderMg,
      vehicleVolumeMl: 1,
    })
  }, [
    activeGroup?.id,
    activeGroup?.tabletStrengthMg,
    activeGroup?.tabletCount,
    activeGroup?.measuredPowderMg,
    activeGroup?.route,
    powderRequiredActiveMg,
    setOralSolution,
  ])

  const prep = useMemo(() => {
    if (!activeGroup) return null
    return buildOralSolutionPrep(oral, activeGroup)
  }, [oral, activeGroup])

  if (!activeGroup || activeGroup.route !== 'oral') return null

  const syncPowderFromActive = () => {
    const tablet = analyzeTablets(
      activeGroup.tabletStrengthMg ?? 0,
      activeGroup.tabletCount ?? 0,
      activeGroup.measuredPowderMg ?? 0,
    )
    const equiv = powderForActiveDrug(
      oral.activeDrugMg,
      tablet.totalActiveMg,
      tablet.measuredPowderMg,
    )
    setOralSolution({ powderMassAddedMg: equiv.requiredPowderMg })
  }

  return (
    <div className="space-y-6">
      <SafetyWarning title="Oral suspension — classroom practical" variant="critical">
        Mixing crushed tablet powder with water illustrates concentration math for an
        oral practical. This is not a validated pharmaceutical suspension. Do not
        use for injection.
      </SafetyWarning>

      <Card title={`Mixing bench · ${activeGroup.drugName} solution`}>
        <p className="mb-4 text-sm text-slate-600">
          Active drug mass is taken from <strong>Powder equivalence</strong> (required
          active drug {powderRequiredActiveMg} mg). Concentration feeds{' '}
          <strong>Solution per Rat</strong> automatically.
        </p>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Active drug in solution (mg)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={oral.activeDrugMg}
              readOnly
              className="bg-slate-50"
              title="Synced from Powder equivalence — required active drug (mg)"
              onChange={() => {}}
            />
            <p className="mt-1 text-xs text-teal">
              Linked from powder hood: required active drug = {powderRequiredActiveMg}{' '}
              mg (edit on the previous station to change).
            </p>
          </div>
          <div>
            <FieldLabel>Crushed powder mass added (mg)</FieldLabel>
            <div className="flex gap-2">
              <TextInput
                type="number"
                min={0}
                value={oral.powderMassAddedMg}
                onChange={(e) =>
                  setOralSolution({
                    powderMassAddedMg: parseFloat(e.target.value) || 0,
                  })
                }
              />
              <button
                type="button"
                onClick={syncPowderFromActive}
                className="shrink-0 rounded-lg border border-teal px-2 text-xs text-teal"
              >
                From API
              </button>
            </div>
          </div>
          <div>
            <FieldLabel>Water / vehicle volume (mL)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              step="any"
              value={oral.vehicleVolumeMl}
              onChange={(e) =>
                setOralSolution({
                  vehicleVolumeMl: parseFloat(e.target.value) || 0,
                })
              }
            />
            <p className="mt-1 text-xs text-slate-500">Default practical: 1 mL.</p>
          </div>
          <div>
            <FieldLabel>Vehicle label</FieldLabel>
            <TextInput
              value={oral.vehicleLabel}
              onChange={(e) =>
                setOralSolution({ vehicleLabel: e.target.value })
              }
            />
          </div>
        </div>

        {prep && (
          <>
            <OralSolutionBeaker
              volumeMl={oral.vehicleVolumeMl}
              activeMg={oral.activeDrugMg}
              powderMg={oral.powderMassAddedMg}
              concentration={prep.concentrationMgPerMl}
              vehicleLabel={oral.vehicleLabel}
            />
            <div className="mt-6">
              <CalcBlock
                formula={prep.formula}
                substitution={prep.substitution}
                steps={prep.steps}
                result={`${prep.concentrationMgPerMl.toFixed(4)} mg/mL active drug`}
                explain="Concentration = active drug mass ÷ liquid volume after mixing."
              />
            </div>
          </>
        )}
      </Card>
    </div>
  )
}