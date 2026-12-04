import { useMemo } from 'react'
import { buildDoseCalculation } from '../../calculations/dose'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { RatSilhouette } from '../lab/RatSilhouette'
import { Card } from '../ui/Card'
import { FieldLabel, TextInput } from '../ui/Field'

export function StepAnimalWeights() {
  const { activeGroup, activeAnimals } = useActiveLabSession()
  const updateAnimal = useExperimentStore((s) => s.updateAnimal)

  const withDose = useMemo(() => {
    if (!activeGroup) return []
    return activeAnimals.map((a) => ({
      animal: a,
      calc: buildDoseCalculation(a, activeGroup),
    }))
  }, [activeAnimals, activeGroup])

  if (!activeGroup) return null

  return (
    <Card title={`Weighing tray · ${activeGroup.drugName}`}>
        <p className="mb-4 text-sm text-slate-600">
          Rats are housed on the polyethylene liner. Updating mass recalculates
          dose for this compound session only.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {withDose.map(({ animal, calc }) => (
            <div key={animal.id} className="space-y-2">
              <RatSilhouette
                id={animal.animalId}
                weightG={
                  animal.weightUnit === 'kg'
                    ? animal.weight * 1000
                    : animal.weight
                }
                doseMg={calc.resultMg}
              />
              <FieldLabel>Edit weight ({animal.weightUnit})</FieldLabel>
              <TextInput
                type="number"
                min={0}
                value={animal.weight}
                onChange={(e) =>
                  updateAnimal(animal.id, {
                    weight: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          ))}
        </div>
    </Card>
  )
}