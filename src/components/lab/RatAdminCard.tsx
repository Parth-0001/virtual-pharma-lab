import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { RatAdministrationResult } from '../../calculations/ratAdministration'
import { RatSilhouette } from './RatSilhouette'
import { SyringeVisual } from './SyringeVisual'

export function RatAdminCard({ row }: { row: RatAdministrationResult }) {
  const [open, setOpen] = useState(false)
  const weightG = row.weightKg * 1000

  return (
    <motion.article
      layout
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <motion.div className="grid gap-4 p-4 md:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col items-center md:items-start">
          <RatSilhouette
            id={row.animalId}
            weightG={weightG}
            doseMg={row.requiredDrugMg}
          />
          <dl className="mt-3 w-full space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Group</dt>
              <dd className="text-right font-medium text-navy">{row.groupName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Standard dose</dt>
              <dd>
                {row.standardDose} {row.doseUnit}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Required drug</dt>
              <dd className="font-bold text-orange-calc">
                {row.requiredDrugMg.toFixed(3)} mg
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Formulation conc.</dt>
              <dd className="text-right text-xs">{row.concentrationLabel}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Theoretical volume</dt>
              <dd className="font-bold text-navy">
                {row.volumePermitted && row.volumeMl != null
                  ? `${row.volumeMl.toFixed(4)} mL`
                  : '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-dashed border-slate-200 pt-4 md:border-l md:border-t-0 md:pl-4 md:pt-0">
          <div>
            <p className="mb-2 font-mono text-xs uppercase text-slate-500">
              {row.drugName} · verified formulation vial
            </p>
            <div className="mb-3 flex h-12 items-end gap-2">
              <div className="h-full w-8 rounded-t border border-slate-400 bg-gradient-to-t from-teal/40 to-sky/20" />
              <span className="text-xs text-slate-600">
                {row.concentrationMgPerMl.toFixed(3)} mg/mL
              </span>
            </div>
            <SyringeVisual
              volumeMl={row.volumePermitted ? row.volumeMl : row.educationalVolumeMl}
              concentrationMgPerMl={row.concentrationMgPerMl}
              enabled={row.volumePermitted}
            />
          </div>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 py-2 text-sm font-medium text-navy hover:bg-slate-100"
      >
        Show calculation
        <ChevronDown
          className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200 bg-gradient-to-b from-sky/5 to-white"
          >
            <ol className="list-decimal space-y-3 px-6 py-4 text-sm text-slate-800">
              <li>
                <strong>Body weight:</strong> {row.weightDisplay}
              </li>
              <li>
                <strong>Standard dose:</strong> {row.standardDose} {row.doseUnit}
              </li>
              <li>
                <strong>Required drug:</strong> {row.doseFormula} →{' '}
                {row.doseSubstitution} = {row.requiredDrugMg.toFixed(4)} mg
                <ul className="mt-1 list-disc pl-5 text-slate-600">
                  {row.doseSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </li>
              <li>
                <strong>Formulation concentration:</strong>{' '}
                {row.concentrationMgPerMl.toFixed(4)} mg/mL ({row.concentrationLabel})
              </li>
              <li>
                <strong>Volume calculation:</strong> {row.volumeFormula}
                {row.volumeSubstitution !== '—' && (
                  <> → {row.volumeSubstitution}</>
                )}
                <ul className="mt-1 list-disc pl-5 text-slate-600">
                  {row.volumeSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </li>
              <li>
                <strong>Final theoretical volume:</strong>{' '}
                {row.volumePermitted && row.volumeMl != null
                  ? `${row.volumeMl.toFixed(4)} mL (verified formulation)`
                  : 'Not available for administration — verify injectable formulation per protocol'}
              </li>
            </ol>
            <div className="border-t border-slate-200 bg-white px-4 py-3 font-mono text-xs text-slate-600">
              {row.exampleNarrative.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}