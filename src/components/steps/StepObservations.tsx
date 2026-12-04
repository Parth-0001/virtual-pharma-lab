import { useEffect, useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { buildOralRatSolutionDose } from '../../calculations/oralSolution'
import { buildRatAdministration } from '../../calculations/ratAdministration'
import { groupObservationStats } from '../../calculations/observations'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { Card } from '../ui/Card'
import { TextInput } from '../ui/Field'

export function StepObservations() {
  const { activeGroup, activeAnimals } = useActiveLabSession()
  const dilution = useExperimentStore((s) => s.dilution)
  const oral = useExperimentStore((s) => s.oralSolution)
  const observations = useExperimentStore((s) => s.observations)
  const syncObservationsFromAnimals = useExperimentStore(
    (s) => s.syncObservationsFromAnimals,
  )
  const updateObservation = useExperimentStore((s) => s.updateObservation)

  useEffect(() => {
    syncObservationsFromAnimals()
  }, [activeAnimals.length, syncObservationsFromAnimals])

  const enriched = useMemo(() => {
    if (!activeGroup) return []
    const ids = new Set(activeAnimals.map((a) => a.animalId))
    return observations
      .filter((row) => ids.has(row.animalId))
      .map((row) => {
        const animal = activeAnimals.find((a) => a.animalId === row.animalId)
        let doseMg = 0
        let vol: number | null = null
        let bodyWeightG = row.bodyWeightG
        if (animal) {
          if (activeGroup.route === 'oral' && oral.vehicleVolumeMl > 0) {
            const oralRow = buildOralRatSolutionDose(
              animal,
              activeGroup,
              oral,
            )
            doseMg = oralRow.requiredDrugMg
            vol = oralRow.solutionVolumeMl
          } else {
            const admin = buildRatAdministration(animal, activeGroup, dilution)
            doseMg = admin.requiredDrugMg
            vol = admin.volumePermitted ? admin.volumeMl : null
          }
          bodyWeightG =
            animal.weightUnit === 'kg' ? animal.weight * 1000 : animal.weight
        }
        return { ...row, doseMg, theoreticalVolumeMl: vol, bodyWeightG }
      })
  }, [observations, activeAnimals, activeGroup, dilution, oral])

  const stats = groupObservationStats(enriched)
  const chartData = [...stats.entries()].map(([name, s]) => ({
    name: name.replace(/^Group \d+ — /, ''),
    avgOnset: s.avgOnset ?? 0,
    avgRecovery: s.avgRecovery ?? 0,
  }))

  const hasChartData = chartData.some(
    (d) => d.avgOnset > 0 || d.avgRecovery > 0,
  )

  if (!activeGroup) return null

  return (
    <div className="space-y-6">
      <p className="font-mono text-sm text-slate-600">
        Observation room · session log for {activeGroup.drugName} only (dose/volume
        linked from dilution chain)
      </p>

      <Card title="Bench notebook">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="p-2">Drug</th>
                <th className="p-2">ID</th>
                <th className="p-2">Weight (g)</th>
                <th className="p-2">Dose (mg)</th>
                <th className="p-2">Vol (mL)</th>
                <th className="p-2">Onset</th>
                <th className="p-2">Recovery</th>
                <th className="p-2">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="p-2">{row.drug}</td>
                  <td className="p-2 font-medium">{row.animalId}</td>
                  <td className="p-2">{row.bodyWeightG}</td>
                  <td className="p-2 text-orange-calc">
                    {row.doseMg.toFixed(3)}
                  </td>
                  <td className="p-2">
                    {row.theoreticalVolumeMl != null
                      ? row.theoreticalVolumeMl.toFixed(3)
                      : '—'}
                  </td>
                  <td className="p-2">
                    <TextInput
                      className="min-w-[72px]"
                      placeholder="min or HH:MM"
                      value={row.timeOnset}
                      onChange={(e) =>
                        updateObservation(row.id, { timeOnset: e.target.value })
                      }
                    />
                  </td>
                  <td className="p-2">
                    <TextInput
                      className="min-w-[72px]"
                      placeholder="min or HH:MM"
                      value={row.timeRecovery}
                      onChange={(e) =>
                        updateObservation(row.id, {
                          timeRecovery: e.target.value,
                        })
                      }
                    />
                  </td>
                  <td className="p-2">
                    <TextInput
                      value={row.remarks}
                      onChange={(e) =>
                        updateObservation(row.id, { remarks: e.target.value })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Session statistics">
        {[...stats.entries()].map(([name, s]) => (
          <div key={name} className="mb-3 text-sm text-slate-700">
            <strong>{name}</strong>: n={s.count}
            {s.avgOnset != null && <> · avg onset {s.avgOnset.toFixed(1)} min</>}
            {s.avgRecovery != null && (
              <> · avg recovery {s.avgRecovery.toFixed(1)} min</>
            )}
          </div>
        ))}
      </Card>

      <Card title="Response chart">
        {hasChartData ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis
                label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              <Bar dataKey="avgOnset" name="Avg onset" fill="#0d9488" />
              <Bar dataKey="avgRecovery" name="Avg recovery" fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-500">
            Enter onset and/or recovery times to populate charts.
          </p>
        )}
      </Card>
    </div>
  )
}