import type { GroupAdminSummary } from '../../calculations/ratAdministration'

export function GroupDoseSummaryTable({
  summary,
  drugName,
}: {
  summary: GroupAdminSummary
  drugName: string
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="bg-navy text-xs uppercase text-white">
            <th className="p-2">Rat ID</th>
            <th className="p-2">Body weight</th>
            <th className="p-2">Standard dose</th>
            <th className="p-2">Required drug</th>
            <th className="p-2">Concentration</th>
            <th className="p-2">Theoretical volume</th>
          </tr>
        </thead>
        <tbody>
          {summary.rows.map((r) => (
            <tr key={r.animalId} className="border-b border-slate-100">
              <td className="p-2 font-medium">{r.animalId}</td>
              <td className="p-2">{r.weightDisplay}</td>
              <td className="p-2">
                {r.standardDose} {r.doseUnit}
              </td>
              <td className="p-2 text-orange-calc">
                {r.requiredDrugMg.toFixed(3)} mg
              </td>
              <td className="p-2">{r.concentrationMgPerMl.toFixed(3)} mg/mL</td>
              <td className="p-2 font-medium text-navy">
                {r.volumePermitted && r.volumeMl != null
                  ? `${r.volumeMl.toFixed(4)} mL`
                  : '—'}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 text-sm">
          <tr>
            <td className="p-2 font-semibold" colSpan={2}>
              Group totals / averages ({drugName})
            </td>
            <td className="p-2">—</td>
            <td className="p-2 font-bold text-orange-calc">
              Σ {summary.totalDrugMg.toFixed(3)} mg
            </td>
            <td className="p-2">—</td>
            <td className="p-2 font-bold">
              {summary.totalVolumePermitted
                ? `Σ ${summary.totalVolumeMl.toFixed(4)} mL`
                : '—'}
            </td>
          </tr>
          <tr>
            <td className="p-2 text-xs text-slate-600" colSpan={6}>
              Average weight {summary.averageWeightG.toFixed(1)} g · average dose{' '}
              {summary.averageDoseMg.toFixed(3)} mg per rat. Group totals are{' '}
              <strong>mathematical estimates</strong> — not instructions for a
              combined injection or administration.
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}