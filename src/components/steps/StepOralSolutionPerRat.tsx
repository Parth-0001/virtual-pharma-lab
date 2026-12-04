import { useMemo } from 'react'
import { Link2 } from 'lucide-react'
import { buildOralGroupSolutionSummary } from '../../calculations/oralSolution'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { OralDoseCard } from '../lab/OralDoseCard'
import { Card } from '../ui/Card'
import { CalcBlock } from '../ui/Field'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepOralSolutionPerRat() {
  const { activeGroup, activeAnimals } = useActiveLabSession()
  const oral = useExperimentStore((s) => s.oralSolution)

  const summary = useMemo(() => {
    if (!activeGroup) return null
    return buildOralGroupSolutionSummary(activeAnimals, activeGroup, oral)
  }, [activeAnimals, activeGroup, oral])

  if (!activeGroup || activeGroup.route !== 'oral' || !summary) return null

  const first = summary.rats[0]
  const D = activeGroup.standardDose
  const W =
    first?.weightDisplay.match(/[\d.]+/)?.[0] ?? '0'
  const C = summary.concentrationMgPerMl

  return (
    <div className="space-y-6">
      <SafetyWarning title="Theoretical oral volumes — not administration orders">
        Each rat may need a different volume. Totals are mathematical estimates for
        the practical notebook — not instructions to prepare one combined dose or
        specific gavage technique.
      </SafetyWarning>

      <Card title="Solution → rat dose link">
        <p className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <Link2 className="h-4 w-4 text-teal" />
          <strong>{activeGroup.drugName}</strong> stock at{' '}
          <span className="font-bold text-orange-calc">
            {C.toFixed(4)} mg/mL
          </span>{' '}
          ({oral.activeDrugMg} mg in {oral.vehicleVolumeMl} mL{' '}
          {oral.vehicleLabel})
        </p>
      </Card>

      {first && (
        <Card title="Worked example (live values)">
          <CalcBlock
            formula="Step 1: Required drug = D × W / 1000; Step 2: Solution volume = required drug ÷ C"
            substitution={`${D} × ${W} / 1000, then ÷ ${C.toFixed(4)}`}
            steps={first.steps}
            result={`${first.requiredDrugMg.toFixed(3)} mg → ${first.solutionVolumeMl.toFixed(4)} mL solution`}
            explain="Changing weight, standard dose, or mixing volumes recalculates every rat instantly."
          />
        </Card>
      )}

      <div className="space-y-3">
        <h3 className="font-mono text-sm uppercase text-navy">Per rat</h3>
        {summary.rats.map((row) => (
          <OralDoseCard key={row.animalId} row={row} />
        ))}
      </div>

      <Card title="Group summary">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-navy text-xs uppercase text-white">
                <th className="p-2">Rat ID</th>
                <th className="p-2">Weight</th>
                <th className="p-2">Dose (mg)</th>
                <th className="p-2">Conc. (mg/mL)</th>
                <th className="p-2">Solution (mL)</th>
              </tr>
            </thead>
            <tbody>
              {summary.rats.map((r) => (
                <tr key={r.animalId} className="border-b border-slate-100">
                  <td className="p-2 font-medium">{r.animalId}</td>
                  <td className="p-2">{r.weightDisplay}</td>
                  <td className="p-2 text-orange-calc">
                    {r.requiredDrugMg.toFixed(3)}
                  </td>
                  <td className="p-2">{C.toFixed(3)}</td>
                  <td className="p-2 font-semibold text-navy">
                    {r.solutionVolumeMl.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 text-sm">
              <tr>
                <td colSpan={2} className="p-2 font-semibold">
                  Group estimates
                </td>
                <td className="p-2 font-bold text-orange-calc">
                  Σ {summary.totalDrugMg.toFixed(3)} mg
                </td>
                <td className="p-2">—</td>
                <td className="p-2 font-bold">
                  Σ {summary.totalSolutionMl.toFixed(4)} mL
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="p-2 text-xs text-slate-600">
                  Avg weight {summary.averageWeightG.toFixed(1)} g · avg dose{' '}
                  {summary.averageDoseMg.toFixed(3)} mg. Σ volumes are notebook
                  math only — each animal is dosed individually.
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  )
}