import { useEffect, useMemo } from 'react'
import { buildDilutionBreakdown, concentrationMgPerMl } from '../../calculations/concentration'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import type { ConcentrationUnit } from '../../types/experiment'
import { DilutionVessel } from '../lab/DilutionVessel'
import { Card } from '../ui/Card'
import { CalcBlock, FieldLabel, SelectInput, TextInput } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

const contextLabels: Record<
  import('../../types/experiment').DilutionInputs['preparationContext'],
  string
> = {
  mathematical: 'Pure mathematics — no administration implied',
  oral_tablet: 'Theoretical oral / non-injectable tablet context',
  verified_injectable:
    'Only if using verified pharmaceutical-grade sterile product per protocol',
}

export function StepDilution() {
  const { activeGroup } = useActiveLabSession()
  const dilution = useExperimentStore((s) => s.dilution)
  const setDilution = useExperimentStore((s) => s.setDilution)

  useEffect(() => {
    if (!activeGroup?.notebookConcentration) return
    setDilution({
      preparationContext: activeGroup.formulationVerified
        ? 'verified_injectable'
        : 'mathematical',
    })
  }, [activeGroup?.id, activeGroup?.formulationVerified, activeGroup?.notebookConcentration, setDilution])

  const breakdown = useMemo(
    () =>
      buildDilutionBreakdown(
        dilution.drugQuantityMg,
        dilution.finalVolumeMl,
        dilution.concentrationUnit,
      ),
    [dilution],
  )

  const showInjectWarning =
    dilution.preparationContext === 'oral_tablet' ||
    dilution.preparationContext === 'mathematical'

  if (!activeGroup) return null

  return (
    <div className="space-y-6">
      <SafetyWarning title="Injectable safety" variant="critical">
        Do not use crushed tablet powder suspended in water or saline as an
        intraperitoneal or other injectable preparation.
      </SafetyWarning>

      <Card title={`Dilution station · ${activeGroup.drugName}`}>
        <p className="mb-4 rounded-lg border border-sky/40 bg-sky/5 px-3 py-2 text-sm text-slate-700">
          Final concentration here is passed automatically to{' '}
          <strong>Rat Dose &amp; Volume</strong> (
          {concentrationMgPerMl(
            dilution.drugQuantityMg,
            dilution.finalVolumeMl,
          ).toFixed(4)}{' '}
          mg/mL live). Change drug mass or volume below to update every rat&apos;s
          theoretical volume instantly.
        </p>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <FieldLabel>Drug quantity (mg)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={dilution.drugQuantityMg}
              onChange={(e) =>
                setDilution({
                  drugQuantityMg: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <FieldLabel>Initial volume (mL) — reference</FieldLabel>
            <TextInput
              type="number"
              min={0}
              value={dilution.initialVolumeMl}
              onChange={(e) =>
                setDilution({
                  initialVolumeMl: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <FieldLabel>Final solution volume (mL)</FieldLabel>
            <TextInput
              type="number"
              min={0}
              step="any"
              value={dilution.finalVolumeMl}
              onChange={(e) =>
                setDilution({
                  finalVolumeMl: parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>
          <div>
            <FieldLabel>Display concentration as</FieldLabel>
            <SelectInput
              value={dilution.concentrationUnit}
              onChange={(e) =>
                setDilution({
                  concentrationUnit: e.target.value as ConcentrationUnit,
                })
              }
            >
              <option value="mg/mL">mg/mL</option>
              <option value="µg/mL">µg/mL</option>
              <option value="mg/L">mg/L</option>
            </SelectInput>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Calculation context</FieldLabel>
            <SelectInput
              value={dilution.preparationContext}
              onChange={(e) =>
                setDilution({
                  preparationContext: e.target
                    .value as typeof dilution.preparationContext,
                })
              }
            >
              <option value="mathematical">Mathematical only</option>
              <option value="oral_tablet">Oral / tablet (non-injectable)</option>
              <option value="verified_injectable">
                Verified sterile injectable (per protocol)
              </option>
            </SelectInput>
          </div>
        </div>

        <DilutionVessel
          volumeMl={dilution.finalVolumeMl}
          drugMg={dilution.drugQuantityMg}
          displayConc={breakdown.displayValue}
          unit={dilution.concentrationUnit}
          context={contextLabels[dilution.preparationContext]}
        />

        <div className="mt-6">
          <CalcBlock
            formula={breakdown.formula}
            substitution={breakdown.substitution}
            steps={breakdown.steps}
            result={`${breakdown.displayValue.toFixed(4)} ${dilution.concentrationUnit}`}
            explain="Concentration is the amount of drug dissolved per unit volume after dilution to the final volume."
          />
        </div>

        {showInjectWarning && (
          <div className="mt-4">
            <SafetyWarning title="Not for IP/IV from tablet powder">
              The concentration shown is a classroom calculation. It must not be
              interpreted as a validated injection concentration when derived
              from crushed tablets.
            </SafetyWarning>
          </div>
        )}
      </Card>
    </div>
  )
}