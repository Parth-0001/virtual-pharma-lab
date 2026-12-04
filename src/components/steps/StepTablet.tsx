import { useMemo } from 'react'
import { analyzeTablets } from '../../calculations/tablet'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { TabletLabScene } from '../lab/TabletScene'
import { Card } from '../ui/Card'
import { CalcBlock, FieldLabel, TextInput } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepTablet() {
  const { activeGroup } = useActiveLabSession()
  const updateGroup = useExperimentStore((s) => s.updateGroup)

  const strength = activeGroup?.tabletStrengthMg ?? 0
  const count = activeGroup?.tabletCount ?? 0
  const powder = activeGroup?.measuredPowderMg ?? 0

  const analysis = useMemo(
    () => analyzeTablets(strength, count, powder),
    [strength, count, powder],
  )

  if (!activeGroup) return null

  const hasTablet = strength > 0

  if (!hasTablet) {
    return (
      <p className="text-sm text-slate-600">
        This compound session does not use tablet weighing on the bench.
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <SafetyWarning title="Tablet preparation — educational context">
        Weighing and crushing tablets illustrates how labeled strength differs
        from total powder mass. This is not a validated sterile injectable
        preparation.
      </SafetyWarning>
      <Card title={`Tableting bench · ${activeGroup.drugName}`}>
        <div className="mb-4 grid gap-4 md:grid-cols-3">
          <div>
            <FieldLabel>Active strength (mg/tablet)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={strength}
              onChange={(e) =>
                updateGroup(activeGroup.id, {
                  tabletStrengthMg: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <FieldLabel>Number of tablets</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={count}
              onChange={(e) =>
                updateGroup(activeGroup.id, {
                  tabletCount: parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </div>
          <div>
            <FieldLabel>Measured powder mass (mg)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={powder}
              onChange={(e) =>
                updateGroup(activeGroup.id, {
                  measuredPowderMg: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
        </div>

        <TabletLabScene
          tabletStrength={strength}
          tabletCount={count}
          totalActive={analysis.totalActiveMg}
          powderMg={powder}
          excipientMg={analysis.excipientMg}
        />

        <div className="mt-6">
          <CalcBlock
            formula="Total active drug (mg) = Tablet strength × Number of tablets"
            substitution={`${strength} × ${count}`}
            steps={[
              `Total API = ${analysis.totalActiveMg.toFixed(2)} mg`,
              `Excipients ≈ ${powder} − ${analysis.totalActiveMg.toFixed(2)} = ${analysis.excipientMg.toFixed(2)} mg`,
            ]}
            result={`${analysis.totalActiveMg.toFixed(2)} mg active in ${powder} mg powder`}
            explain="Inactive ingredients increase the mass you weigh on the balance beyond the labeled drug content."
          />
        </div>
      </Card>
    </div>
  )
}