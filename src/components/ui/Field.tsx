import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'

const labelClass = 'mb-1 block text-sm font-medium text-slate-700'
const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal focus:ring-2 focus:ring-teal/20 outline-none'

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className={labelClass}>{children}</label>
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={inputClass} {...props} />
}

export { NumericInput } from './NumericInput'

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={inputClass} {...props} />
}

export function CalcBlock({
  formula,
  substitution,
  steps,
  result,
  explain,
}: {
  formula: string
  substitution?: string
  steps?: string[]
  result: string
  explain?: string
}) {
  return (
    <div className="rounded-lg border border-sky/30 bg-gradient-to-br from-sky/5 to-teal/5 p-4 text-left">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        Formula
      </p>
      <p className="mt-1 font-mono text-sm text-navy">{formula}</p>
      {substitution && (
        <>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-teal">
            Substitution
          </p>
          <p className="mt-1 font-mono text-sm text-slate-800">{substitution}</p>
        </>
      )}
      {steps && steps.length > 0 && (
        <ul className="mt-3 list-inside list-decimal space-y-1 text-sm text-slate-700">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-lg font-bold text-orange-calc">{result}</p>
      {explain && (
        <p className="mt-2 text-sm text-slate-600">{explain}</p>
      )}
    </div>
  )
}