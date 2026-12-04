import { Plus, Trash2 } from 'lucide-react'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import type { Animal, RouteOfAdmin } from '../../types/experiment'
import { DrugSelector } from '../lab/DrugSelector'
import { Card } from '../ui/Card'
import { FieldLabel, SelectInput, TextInput } from '../ui/Field'

export function StepSetup() {
  const { allGroups, activeGroup, activeGroupId, activeAnimals, sessionReady } =
    useActiveLabSession()
  const meta = useExperimentStore((s) => s.meta)
  const updateMeta = useExperimentStore((s) => s.updateMeta)
  const setActiveGroup = useExperimentStore((s) => s.setActiveGroup)
  const updateGroup = useExperimentStore((s) => s.updateGroup)
  const addAnimal = useExperimentStore((s) => s.addAnimal)
  const updateAnimal = useExperimentStore((s) => s.updateAnimal)
  const removeAnimal = useExperimentStore((s) => s.removeAnimal)

  return (
    <div className="space-y-6">
      <DrugSelector
        groups={allGroups}
        activeGroupId={activeGroupId}
        onSelect={setActiveGroup}
      />

      {!sessionReady && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Choose a compound above to open the protocol binder and unlock the
          next stations on the bench.
        </p>
      )}

      {sessionReady && activeGroup && (
        <>
          <Card title="Protocol binder · session record">
            <FieldLabel>Experiment title</FieldLabel>
            <TextInput
              value={meta.name}
              onChange={(e) => updateMeta(e.target.value)}
            />
            <dl className="mt-4 grid gap-2 text-sm md:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs uppercase text-slate-500">Active compound</dt>
                <dd className="font-semibold text-navy">{activeGroup.drugName}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs uppercase text-slate-500">Animals on bench</dt>
                <dd className="font-semibold text-navy">{activeAnimals.length}</dd>
              </div>
            </dl>
          </Card>

          <Card title={`Formulation card · ${activeGroup.drugName}`}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>Drug name (label)</FieldLabel>
                <TextInput
                  value={activeGroup.drugName}
                  onChange={(e) =>
                    updateGroup(activeGroup.id, { drugName: e.target.value })
                  }
                />
              </div>
              <div>
                <FieldLabel>Category</FieldLabel>
                <TextInput
                  value={activeGroup.drugCategory}
                  onChange={(e) =>
                    updateGroup(activeGroup.id, { drugCategory: e.target.value })
                  }
                />
              </div>
              {!activeGroup.isControl && (
                <>
                  <div>
                    <FieldLabel>Standard dose</FieldLabel>
                    <TextInput
                      type="number"
                      min={0}
                      step="any"
                      value={activeGroup.standardDose}
                      onChange={(e) =>
                        updateGroup(activeGroup.id, {
                          standardDose: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Dose unit</FieldLabel>
                    <SelectInput
                      value={activeGroup.doseUnit}
                      onChange={(e) =>
                        updateGroup(activeGroup.id, {
                          doseUnit: e.target.value as typeof activeGroup.doseUnit,
                        })
                      }
                    >
                      <option value="mg/kg">mg/kg</option>
                      <option value="µg/kg">µg/kg</option>
                    </SelectInput>
                  </div>
                </>
              )}
              <div>
                <FieldLabel>Route</FieldLabel>
                <SelectInput
                  value={activeGroup.route}
                  onChange={(e) =>
                    updateGroup(activeGroup.id, {
                      route: e.target.value as RouteOfAdmin,
                    })
                  }
                >
                  <option value="IP">IP</option>
                  <option value="oral">Oral</option>
                  <option value="IV">IV</option>
                  <option value="SC">SC</option>
                  <option value="IM">IM</option>
                  <option value="other">Other</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel>Bench group label</FieldLabel>
                <TextInput
                  value={activeGroup.name}
                  onChange={(e) =>
                    updateGroup(activeGroup.id, { name: e.target.value })
                  }
                />
              </div>
            </div>
          </Card>

          <Card title="Animal log · this compound only">
            <div className="space-y-3">
              {activeAnimals.map((a) => (
                <AnimalRow
                  key={a.id}
                  animal={a}
                  onChange={(patch) => updateAnimal(a.id, patch)}
                  onRemove={() => removeAnimal(a.id)}
                />
              ))}
            </div>
            <button
              type="button"
              className="mt-4 flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-sm font-medium text-white shadow-sm"
              onClick={() => {
                const prefix = activeGroup.isControl
                  ? 'C'
                  : activeGroup.drugName.charAt(0).toUpperCase()
                const n = activeAnimals.length + 1
                const row: Animal = {
                  id: crypto.randomUUID(),
                  animalId: `${prefix}${n}`,
                  weight: 250,
                  weightUnit: 'g',
                  groupId: activeGroup.id,
                }
                addAnimal(row)
              }}
            >
              <Plus className="h-4 w-4" />
              Add rat to this session
            </button>
          </Card>
        </>
      )}
    </div>
  )
}

function AnimalRow({
  animal,
  onChange,
  onRemove,
}: {
  animal: Animal
  onChange: (p: Partial<Animal>) => void
  onRemove: () => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-4 md:items-end">
      <div>
        <FieldLabel>Animal ID</FieldLabel>
        <TextInput
          value={animal.animalId}
          onChange={(e) => onChange({ animalId: e.target.value })}
        />
      </div>
      <div>
        <FieldLabel>Weight</FieldLabel>
        <TextInput
          type="number"
          min={0}
          value={animal.weight}
          onChange={(e) =>
            onChange({ weight: parseFloat(e.target.value) || 0 })
          }
        />
      </div>
      <div>
        <FieldLabel>Unit</FieldLabel>
        <SelectInput
          value={animal.weightUnit}
          onChange={(e) =>
            onChange({ weightUnit: e.target.value as 'g' | 'kg' })
          }
        >
          <option value="g">g</option>
          <option value="kg">kg</option>
        </SelectInput>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="flex h-10 items-center justify-center rounded-lg border border-red-200 text-warn"
        aria-label="Remove animal"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}