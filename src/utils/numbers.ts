/** Coerce to a finite number for calculations (empty/invalid → 0). */
export function finiteNum(value: number | null | undefined, fallback = 0): number {
  if (value == null || !Number.isFinite(value)) return fallback
  return value
}

export function safeDivide(
  numerator: number,
  denominator: number,
  fallback = 0,
): number {
  const n = finiteNum(numerator)
  const d = finiteNum(denominator)
  if (d === 0) return fallback
  const result = n / d
  return Number.isFinite(result) ? result : fallback
}

/** Display helper — never throws; use while fields are empty mid-edit. */
export function formatNum(
  value: number | null | undefined,
  decimals = 2,
  placeholder = '—',
): string {
  if (value == null || !Number.isFinite(value)) return placeholder
  return value.toFixed(decimals)
}