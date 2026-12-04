import { useEffect, useRef, useState } from 'react'
import type { InputHTMLAttributes } from 'react'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal focus:ring-2 focus:ring-teal/20 outline-none'

type NumericInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type'
> & {
  value: number
  onChange: (value: number) => void
  /** Shown when stored value is 0 and field is not focused (optional blank). */
  allowEmptyDisplay?: boolean
  /** Whole numbers only (e.g. tablet count). */
  integer?: boolean
}

const DECIMAL_PATTERN = /^-?\d*\.?\d*$/
const INTEGER_PATTERN = /^-?\d*$/

export function NumericInput({
  value,
  onChange,
  allowEmptyDisplay = true,
  integer = false,
  className = '',
  onFocus,
  onBlur,
  min,
  step,
  ...rest
}: NumericInputProps) {
  const [focused, setFocused] = useState(false)
  const [draft, setDraft] = useState(() =>
    value === 0 && allowEmptyDisplay ? '' : String(value),
  )
  const valueRef = useRef(value)
  valueRef.current = value

  useEffect(() => {
    if (focused) return
    const v = valueRef.current
    setDraft(v === 0 && allowEmptyDisplay ? '' : String(v))
  }, [value, focused, allowEmptyDisplay])

  function commit(raw: string) {
    const trimmed = raw.trim()
    if (trimmed === '' || trimmed === '-' || trimmed === '.') {
      onChange(0)
      return
    }
    const parsed = parseFloat(trimmed)
    if (Number.isFinite(parsed)) {
      let next = integer ? Math.floor(parsed) : parsed
      if (min != null && typeof min === 'number' && next < min) next = min
      onChange(next)
    }
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      className={`${inputClass} ${className}`.trim()}
      value={draft}
      min={min}
      step={step}
      {...rest}
      onFocus={(e) => {
        setFocused(true)
        setDraft(String(valueRef.current === 0 ? '' : valueRef.current))
        onFocus?.(e)
      }}
      onBlur={(e) => {
        setFocused(false)
        commit(draft)
        const v = valueRef.current
        setDraft(v === 0 && allowEmptyDisplay ? '' : String(v))
        onBlur?.(e)
      }}
      onChange={(e) => {
        const next = e.target.value
        const pattern = integer ? INTEGER_PATTERN : DECIMAL_PATTERN
        if (pattern.test(next) || next === '') {
          setDraft(next)
          if (next !== '' && next !== '-' && next !== '.') {
            const parsed = integer ? parseInt(next, 10) : parseFloat(next)
            if (Number.isFinite(parsed)) {
              const v = integer ? Math.floor(parsed) : parsed
              onChange(v)
            }
          }
        }
      }}
    />
  )
}