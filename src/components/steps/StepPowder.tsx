import { useMemo } from 'react'
import { analyzeTablets, powderForActiveDrug } from '../../calculations/tablet'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { PowderProportion } from '../lab/PowderProportion'
import { Card } from '../ui/Card'
import { CalcBlock, FieldLabel, TextInput } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepPowder() {
  const { activeGroup } = useActiveLabSession()
  const powderRequiredActiveMg = useExperimentStore(
    (s) => s.powderRequiredActiveMg,
  )
  const setPowderTarget = useExperimentStore((s) => s.setPowderTarget)

  const strength = activeGroup?.tabletStrengthMg ?? 0
  const count = activeGroup?.tabletCount ?? 0
  const powderMass = activeGroup?.measuredPowderMg ?? 0

  const analysis = useMemo(
    () => analyzeTablets(strength, count, powderMass),
    [strength, count, powderMass],
  )

  const equiv = useMemo(
    () =>
      powderForActiveDrug(
        powderRequiredActiveMg,
        analysis.totalActiveMg,
        analysis.measuredPowderMg,
      ),
    [analysis, powderRequiredActiveMg],
  )

  if (!activeGroup?.tabletStrengthMg) return null

  return (
    <div className="space-y-6">
      <SafetyWarning title="Tablet content calculation only" variant="critical">
        Powder equivalence describes how much crushed tablet mass corresponds to a
        target active drug amount. It does not describe a sterile injectable
        solution.
      </SafetyWarning>

      <p className="text-sm text-slate-600">
        Next stations: dissolve powder in water on the mixing bench, then calculate
        mL of solution for each rat.
      </p>
      <Card title={`Powder hood · ${activeGroup.drugName}`}>
        <div className="mb-4 max-w-sm">
          <FieldLabel>Required active drug (mg)</FieldLabel>
          <TextInput
            type="number"
            min={0}
            value={powderRequiredActiveMg}
            onChange={(e) =>
              setPowderTarget(
                activeGroup.id,
                parseFloat(e.target.value) || 0,
              )
            }
          />
        </div>

        <PowderProportion
          totalPowder={analysis.measuredPowderMg}
          totalActive={analysis.totalActiveMg}
          requiredActive={powderRequiredActiveMg}
          requiredPowder={equiv.requiredPowderMg}
        />
        <CalcBlock
          formula={equiv.formula}
          substitution={equiv.substitution}
          steps={[
            `${equiv.substitution} = ${equiv.requiredPowderMg.toFixed(2)} mg powder`,
          ]}
          result={`${equiv.requiredPowderMg.toFixed(2)} mg tablet powder`}
          explain={equiv.explanation}
        />
      </Card>
    </div>
  )
}