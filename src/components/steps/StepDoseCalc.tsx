import { useMemo } from 'react'
import { buildDoseCalculation } from '../../calculations/dose'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { AnimatedNumber } from '../ui/AnimatedNumber'
import { Card } from '../ui/Card'
import { CalcBlock } from '../ui/Field'

export function StepDoseCalc() {
  const { activeGroup, activeAnimals } = useActiveLabSession()

  const rows = useMemo(() => {
    if (!activeGroup) return []
    return activeAnimals.map((animal) => ({
      animal,
      calc: buildDoseCalculation(animal, activeGroup),
    }))
  }, [activeAnimals, activeGroup])

  if (!activeGroup) return null

  return (
    <div className="space-y-6">
      <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-700">
        Fume-hood worksheet · {activeGroup.drugName} · {activeGroup.standardDose}{' '}
        {activeGroup.doseUnit}
      </p>
      {rows.map(({ animal, calc }) => (
        <Card
          key={animal.id}
          title={`Specimen ${animal.animalId}`}
        >
          <p className="mb-2 text-sm text-slate-600">
            Weight: {calc.weightDisplay}
          </p>
          <CalcBlock
            formula={calc.formula}
            substitution={calc.substitution}
            steps={calc.steps}
            result={`Required drug: ${calc.resultMg.toFixed(3)} mg`}
            explain="Multiply the dose per kilogram by the animal mass (converting grams to kilograms when needed) to obtain the amount of drug required for that individual."
          />
          <p className="mt-2 text-lg font-bold text-orange-calc">
            Balance readout:{' '}
            <AnimatedNumber value={calc.resultMg} decimals={3} suffix=" mg" />
          </p>
        </Card>
      ))}
    </div>
  )
}