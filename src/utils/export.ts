import { buildOralRatSolutionDose } from '../calculations/oralSolution'
import { buildRatAdministration } from '../calculations/ratAdministration'
import { buildDilutionBreakdown } from '../calculations/concentration'
import { analyzeTablets, powderForActiveDrug } from '../calculations/tablet'
import type { ExperimentState } from '../types/experiment'

export function buildCsv(state: ExperimentState): string {
  const headers = [
    'Group',
    'Drug',
    'Animal ID',
    'Weight (g)',
    'Dose (mg)',
    'Theoretical volume (mL)',
    'Onset',
    'Recovery',
    'Remarks',
  ]
  const lines = [headers.join(',')]

  const animals = state.activeGroupId
    ? state.animals.filter((a) => a.groupId === state.activeGroupId)
    : state.animals

  for (const animal of animals) {
    const group = state.groups.find((g) => g.id === animal.groupId)
    if (!group) continue
    const w =
      animal.weightUnit === 'kg' ? animal.weight * 1000 : animal.weight
    let doseVal: number
    let vol: number | null
    if (group.route === 'oral' && state.oralSolution.vehicleVolumeMl > 0) {
      const o = buildOralRatSolutionDose(animal, group, state.oralSolution)
      doseVal = o.requiredDrugMg
      vol = o.solutionVolumeMl
    } else {
      const admin = buildRatAdministration(animal, group, state.dilution)
      doseVal = admin.requiredDrugMg
      vol = admin.volumePermitted ? admin.volumeMl : null
    }
    const obs = state.observations.find((o) => o.animalId === animal.animalId)
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
    lines.push(
      [
        esc(group.name),
        esc(group.drugName),
        animal.animalId,
        w,
        doseVal.toFixed(4),
        vol != null ? vol.toFixed(4) : '',
        esc(obs?.timeOnset ?? ''),
        esc(obs?.timeRecovery ?? ''),
        esc(obs?.remarks ?? ''),
      ].join(','),
    )
  }
  return lines.join('\n')
}

export function downloadCsv(state: ExperimentState, filename: string) {
  const blob = new Blob([buildCsv(state)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function buildPrintableHtml(state: ExperimentState): string {
  const rows = state.animals
    .map((animal) => {
      const group = state.groups.find((g) => g.id === animal.groupId)
      if (!group) return ''
      let doseMg: number
      let volStr = ''
      if (group.route === 'oral' && state.oralSolution.vehicleVolumeMl > 0) {
        const o = buildOralRatSolutionDose(animal, group, state.oralSolution)
        doseMg = o.requiredDrugMg
        volStr = ` · ${o.solutionVolumeMl.toFixed(3)} mL soln`
      } else {
        const admin = buildRatAdministration(animal, group, state.dilution)
        doseMg = admin.requiredDrugMg
        if (admin.volumePermitted && admin.volumeMl != null) {
          volStr = ` · ${admin.volumeMl.toFixed(3)} mL`
        }
      }
      return `<tr><td>${animal.animalId}</td><td>${group.drugName}</td><td>${doseMg.toFixed(3)} mg${volStr}</td></tr>`
    })
    .join('')

  const dil = buildDilutionBreakdown(
    state.dilution.drugQuantityMg,
    state.dilution.finalVolumeMl,
    state.dilution.concentrationUnit,
  )

  return `<!DOCTYPE html><html><head><title>${state.meta.name}</title>
  <style>body{font-family:system-ui;padding:24px;color:#0f2744}h1{font-size:1.25rem}
  table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border:1px solid #ccc;padding:6px}
  .muted{color:#64748b;font-size:12px}</style></head><body>
  <h1>${state.meta.name}</h1>
  <p class="muted">Educational summary — not veterinary prescribing guidance.</p>
  <h2>Calculated doses</h2><table><thead><tr><th>ID</th><th>Drug</th><th>Dose</th></tr></thead><tbody>${rows}</tbody></table>
  <h2>Dilution (theoretical)</h2><p>${dil.formula}: ${dil.displayValue.toFixed(4)} ${state.dilution.concentrationUnit}</p>
  </body></html>`
}

export function exportPdfViaPrint(state: ExperimentState) {
  const html = buildPrintableHtml(state)
  const win = window.open('', '_blank')
  if (!win) return
  win.document.write(html)
  win.document.close()
  win.focus()
  win.print()
}

export function summaryTabletSection(state: ExperimentState): string[] {
  const lines: string[] = []
  const groups = state.activeGroupId
    ? state.groups.filter((g) => g.id === state.activeGroupId)
    : state.groups
  for (const g of groups) {
    if (!g.tabletStrengthMg) continue
    const a = analyzeTablets(
      g.tabletStrengthMg,
      g.tabletCount ?? 0,
      g.measuredPowderMg ?? 0,
    )
    const eq = powderForActiveDrug(
      state.powderRequiredActiveMg,
      a.totalActiveMg,
      a.measuredPowderMg,
    )
    lines.push(
      `${g.drugName}: ${a.totalActiveMg} mg API in ${a.measuredPowderMg} mg powder; ` +
        `${state.powderRequiredActiveMg} mg API ≈ ${eq.requiredPowderMg.toFixed(2)} mg powder`,
    )
  }
  return lines
}