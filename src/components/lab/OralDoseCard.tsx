import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { OralRatSolutionDose } from '../../calculations/oralSolution'
import { RatSilhouette } from './RatSilhouette'

export function OralDoseCard({ row }: { row: OralRatSolutionDose }) {
  const [open, setOpen] = useState(false)
  const weightG = Number(row.weightDisplay.replace(/[^\d.]/g, '')) || 250

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <motion.div className="grid gap-4 p-4 md:grid-cols-2">
        <div className="flex flex-col items-center md:items-start">
          <RatSilhouette
            id={row.animalId}
            weightG={weightG}
            doseMg={row.requiredDrugMg}
          />
          <dl className="mt-2 w-full space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Dose required</dt>
              <dd className="font-bold text-orange-calc">
                {row.requiredDrugMg.toFixed(3)} mg
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Stock solution</dt>
              <dd>{row.solutionConcentrationMgPerMl.toFixed(3)} mg/mL</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Give (theoretical)</dt>
              <dd className="text-lg font-bold text-navy">
                {row.solutionVolumeMl.toFixed(3)} mL
              </dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center border-t border-dashed border-slate-200 pt-4 md:border-l md:border-t-0 md:pt-0">
          <svg viewBox="0 0 80 100" className="h-24 w-16" aria-hidden>
            <rect x="28" y="10" width="24" height="55" rx="3" fill="#f1f5f9" stroke="#0f2744" />
            <rect
              x="32"
              y={50 - Math.min(35, row.solutionVolumeMl * 8)}
              width="16"
              height={Math.min(35, row.solutionVolumeMl * 8)}
              fill="#0d9488"
              opacity="0.75"
            />
            <text x="40" y="80" textAnchor="middle" fontSize="7" fill="#0f2744">
              oral pipette
            </text>
          </svg>
          <p className="mt-2 text-center text-xs text-slate-600">
            {row.solutionVolumeMl.toFixed(3)} mL of prepared solution
          </p>
        </div>
      </motion.div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 py-2 text-sm font-medium text-navy"
      >
        Show calculation
        <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm"
          >
            <ol className="list-decimal space-y-2 pl-4">
              <li>
                Weight {row.weightDisplay}; standard dose {row.standardDose}{' '}
                {row.doseUnit}
              </li>
              <li>
                {row.doseFormula} → {row.doseSubstitution} ={' '}
                {row.requiredDrugMg.toFixed(4)} mg
              </li>
              <li>
                {row.volumeFormula} → {row.volumeSubstitution} ={' '}
                {row.solutionVolumeMl.toFixed(4)} mL
              </li>
            </ol>
            <ul className="mt-2 list-disc pl-8 text-slate-600">
              {row.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}