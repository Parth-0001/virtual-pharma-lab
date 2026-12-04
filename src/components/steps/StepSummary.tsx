import { useMemo } from 'react'
import { Download, FileText, Printer } from 'lucide-react'
import { buildDoseCalculation } from '../../calculations/dose'
import { buildDilutionBreakdown } from '../../calculations/concentration'
import { analyzeTablets } from '../../calculations/tablet'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { buildOralGroupSolutionSummary } from '../../calculations/oralSolution'
import { useRatAdministration } from '../../hooks/useRatAdministration'
import { GroupDoseSummaryTable } from '../lab/GroupDoseSummaryTable'
import { useExperimentStore } from '../../store/experimentStore'
import {
  downloadCsv,
  exportPdfViaPrint,
  summaryTabletSection,
} from '../../utils/export'
import { Card } from '../ui/Card'
import { SafetyWarning } from '../ui/SafetyBanner'

export function StepSummary() {
  const state = useExperimentStore()
  const { activeGroup, activeAnimals } = useActiveLabSession()
  const { summary: adminSummary } = useRatAdministration()
  const oralSummary = useMemo(() => {
    if (!activeGroup || activeGroup.route !== 'oral') return null
    return buildOralGroupSolutionSummary(
      activeAnimals,
      activeGroup,
      state.oralSolution,
    )
  }, [activeAnimals, activeGroup, state.oralSolution])

  const doseRows = useMemo(() => {
    if (!activeGroup) return []
    return activeAnimals.map((a) => ({
      a,
      g: activeGroup,
      calc: buildDoseCalculation(a, activeGroup),
    }))
  }, [activeAnimals, activeGroup])

  const dilution = buildDilutionBreakdown(
    state.dilution.drugQuantityMg,
    state.dilution.finalVolumeMl,
    state.dilution.concentrationUnit,
  )

  const tabletLines = summaryTabletSection(state)
  const sessionObs = state.observations.filter((o) =>
    activeAnimals.some((a) => a.animalId === o.animalId),
  )

  if (!activeGroup) return null

  return (
    <div className="print-area space-y-6">
      <SafetyWarning title="Session report">
        This summary covers <strong>{activeGroup.drugName}</strong> only.
        Calculated fields are from formulas; observations are what you entered.
      </SafetyWarning>

      <div className="no-print flex flex-wrap gap-3">
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm text-white"
          onClick={() =>
            downloadCsv(
              state,
              `${activeGroup.drugName.replace(/\s+/g, '-')}-session.csv`,
            )
          }
        >
          <Download className="h-4 w-4" />
          Download CSV
        </button>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm"
          onClick={() => exportPdfViaPrint(state)}
        >
          <FileText className="h-4 w-4" />
          Export / print PDF
        </button>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" />
          Print summary
        </button>
      </div>

      <Card title="Session archive">
        <p className="text-sm">{state.meta.name}</p>
        <p className="mt-2 text-sm text-slate-600">
          Compound: <strong>{activeGroup.drugName}</strong> · Animals:{' '}
          {activeAnimals.length}
        </p>
      </Card>

      {oralSummary && (
        <Card title="Oral solution per rat (calculated)">
          <p className="mb-2 text-sm">
            Stock {state.oralSolution.activeDrugMg} mg in{' '}
            {state.oralSolution.vehicleVolumeMl} mL →{' '}
            {oralSummary.concentrationMgPerMl.toFixed(3)} mg/mL
          </p>
          <ul className="text-sm">
            {oralSummary.rats.map((r) => (
              <li key={r.animalId}>
                {r.animalId}: {r.requiredDrugMg.toFixed(3)} mg →{' '}
                {r.solutionVolumeMl.toFixed(3)} mL solution
              </li>
            ))}
          </ul>
        </Card>
      )}

      {adminSummary && activeGroup.route !== 'oral' && (
        <Card title="Rat dose & volume chain (calculated)">
          <GroupDoseSummaryTable
            summary={adminSummary}
            drugName={activeGroup.drugName}
          />
        </Card>
      )}

      <Card title="Individual doses (calculated)">
        <ul className="space-y-1 text-sm">
          {doseRows.map(({ a, calc }) => (
            <li key={a.id}>
              <strong>{a.animalId}</strong>: {calc.resultMg.toFixed(3)} mg
            </li>
          ))}
        </ul>
      </Card>

      {tabletLines.length > 0 && (
        <Card title="Tablet & powder (calculated)">
          <ul className="list-disc pl-5 text-sm">
            {tabletLines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          {activeGroup.tabletStrengthMg && (
            <p className="mt-2 text-xs text-slate-500">
              {activeGroup.drugName}: strength {activeGroup.tabletStrengthMg}{' '}
              mg/tablet × {activeGroup.tabletCount} tablets; measured powder{' '}
              {activeGroup.measuredPowderMg} mg (excipients ~
              {analyzeTablets(
                activeGroup.tabletStrengthMg,
                activeGroup.tabletCount ?? 0,
                activeGroup.measuredPowderMg ?? 0,
              ).excipientMg.toFixed(1)}{' '}
              mg).
            </p>
          )}
        </Card>
      )}

      {activeGroup.notebookConcentration != null && (
        <Card title="Concentration (calculated)">
          <p className="text-sm">
            {dilution.formula} → {dilution.displayValue.toFixed(4)}{' '}
            {state.dilution.concentrationUnit} ({state.dilution.preparationContext})
          </p>
        </Card>
      )}

      {activeGroup.formulationVerified && (
        <Card title="Injectable formulation notes">
          <p className="text-sm">
            {activeGroup.drugName}: verified{' '}
            {activeGroup.verifiedInjectableConcentration} mg/mL (when protocol
            checkbox enabled).
          </p>
        </Card>
      )}

      <Card title="Observations (user-entered)">
        {sessionObs.length === 0 ? (
          <p className="text-sm text-slate-500">No observation rows.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-slate-500">
                <th className="p-1">ID</th>
                <th className="p-1">Onset</th>
                <th className="p-1">Recovery</th>
                <th className="p-1">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {sessionObs.map((o) => (
                <tr key={o.id}>
                  <td className="p-1">{o.animalId}</td>
                  <td className="p-1">{o.timeOnset || '—'}</td>
                  <td className="p-1">{o.timeRecovery || '—'}</td>
                  <td className="p-1">{o.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}