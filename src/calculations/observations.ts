import type { ObservationRow } from '../types/experiment'

function parseTimeToMinutes(t: string): number | null {
  const trimmed = t.trim()
  if (!trimmed) return null
  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/)
  if (match) {
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10)
  }
  const num = parseFloat(trimmed)
  return Number.isFinite(num) ? num : null
}

export interface ObservationStats {
  count: number
  avgOnset: number | null
  avgRecovery: number | null
  minOnset: number | null
  maxOnset: number | null
  minRecovery: number | null
  maxRecovery: number | null
}

export function statsForRows(rows: ObservationRow[]): ObservationStats {
  const onsets = rows
    .map((r) => parseTimeToMinutes(r.timeOnset))
    .filter((v): v is number => v !== null)
  const recoveries = rows
    .map((r) => parseTimeToMinutes(r.timeRecovery))
    .filter((v): v is number => v !== null)

  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null

  return {
    count: rows.length,
    avgOnset: avg(onsets),
    avgRecovery: avg(recoveries),
    minOnset: onsets.length ? Math.min(...onsets) : null,
    maxOnset: onsets.length ? Math.max(...onsets) : null,
    minRecovery: recoveries.length ? Math.min(...recoveries) : null,
    maxRecovery: recoveries.length ? Math.max(...recoveries) : null,
  }
}

export function groupObservationStats(
  rows: ObservationRow[],
): Map<string, ObservationStats> {
  const map = new Map<string, ObservationRow[]>()
  for (const r of rows) {
    const list = map.get(r.groupName) ?? []
    list.push(r)
    map.set(r.groupName, list)
  }
  const result = new Map<string, ObservationStats>()
  for (const [name, groupRows] of map) {
    result.set(name, statsForRows(groupRows))
  }
  return result
}