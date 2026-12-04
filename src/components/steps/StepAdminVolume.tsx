import { motion } from 'framer-motion'
import { Link2 } from 'lucide-react'
import { useRatAdministration } from '../../hooks/useRatAdministration'
import { useExperimentStore } from '../../store/experimentStore'
import { GroupDoseSummaryTable } from '../lab/GroupDoseSummaryTable'
import { RatAdminCard } from '../lab/RatAdminCard'
import { Card } from '../ui/Card'
import { CalcBlock } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepAdminVolume() {
  const { activeGroup, concentration, summary, dilution, activeAnimals } =
    useRatAdministration()
  const updateGroup = useExperimentStore((s) => s.updateGroup)

  if (!activeGroup || activeGroup.isControl || !summary) return null

  const first = summary.rows[0]
  const verified = activeGroup.formulationVerified

  return (
    <div className="space-y-6">
        <SafetyWarning title="Mathematical chain — not administration orders" variant="critical">
          This station links dilution concentration to each rat&apos;s mg/kg dose and
          theoretical volume. Outputs are calculations only. No injection technique,
          needle choice, maximum IP volume, or procedural instructions are provided.
        </SafetyWarning>

        <Card title="Formulation → animal dose link">
          <div className="flex flex-wrap items-start gap-3 rounded-lg border border-teal/30 bg-teal/5 p-4">
            <Link2 className="h-5 w-5 text-teal" aria-hidden />
            <motion.div className="text-sm text-slate-800">
              <p>
                <strong>{activeGroup.drugName}</strong> · concentration from{' '}
                {concentration?.fromDilution
                  ? 'dilution station (updates live)'
                  : 'verified label'}
              </p>
              <p className="mt-2 text-2xl font-bold text-orange-calc">
                {concentration?.mgPerMl.toFixed(4)} mg/mL
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {dilution.drugQuantityMg} mg in {dilution.finalVolumeMl} mL final
                volume · standard dose {activeGroup.standardDose}{' '}
                {activeGroup.doseUnit} applied per rat below.
              </p>
            </motion.div>
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) =>
                updateGroup(activeGroup.id, {
                  formulationVerified: e.target.checked,
                })
              }
            />
            Step 10 — Verified injectable formulation (institutional protocol)
          </label>
          {!verified && (
            <SafetyWarning title="Volumes administratively unavailable" className="mt-3">
              Uncheck disables administration-ready syringe readouts. Educational
              worked examples may still show the dose ÷ concentration relationship.
            </SafetyWarning>
          )}
        </Card>

        {first && (
          <Card title="Educational worked example (your values)">
            <CalcBlock
              formula="Step 1: Required drug (mg) = D (mg/kg) × W (g) / 1000"
              substitution={`${activeGroup.standardDose} × ${(first.weightKg * 1000).toFixed(0)} / 1000`}
              steps={first.exampleNarrative}
              result={`Dose = ${first.requiredDrugMg.toFixed(4)} mg · Volume = ${
                first.educationalVolumeMl != null
                  ? `${first.educationalVolumeMl.toFixed(4)} mL`
                  : '—'
              }`}
              explain="Substitutions refresh automatically when weight, standard dose, or dilution concentration changes."
            />
          </Card>
        )}

        <div className="space-y-4">
          <h3 className="font-mono text-sm uppercase tracking-wide text-navy">
            Individual rats ({activeAnimals.length})
          </h3>
          {summary.rows.map((row) => (
            <RatAdminCard key={row.animalId} row={row} />
          ))}
        </div>

        <Card title="Group-wise dose summary">
          <GroupDoseSummaryTable
            summary={summary}
            drugName={activeGroup.drugName}
          />
        </Card>
    </div>
  )
}