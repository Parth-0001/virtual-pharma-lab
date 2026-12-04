export function PowderProportion({
  totalPowder,
  totalActive,
  requiredActive,
  requiredPowder,
}: {
  totalPowder: number
  totalActive: number
  requiredActive: number
  requiredPowder: number
}) {
  const excipient = Math.max(0, totalPowder - totalActive)
  const slice = totalPowder > 0 ? (requiredPowder / totalPowder) * 100 : 0
  const apiWidth = totalPowder > 0 ? (totalActive / totalPowder) * 300 : 0

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 300 80" className="w-full max-w-md" aria-hidden>
        <rect x="0" y="20" width="300" height="40" rx="6" fill="#e2e8f0" />
        <rect
          x="0"
          y="20"
          width={apiWidth}
          height="40"
          rx="6"
          fill="#38bdf8"
        />
        <rect
          x="0"
          y="20"
          width={slice * 3}
          height="40"
          rx="6"
          fill="#ea580c"
          opacity="0.35"
        />
        <text x="8" y="48" fontSize="11" fill="#0f2744">
          Full batch: {totalPowder} mg powder ({totalActive} mg API + {excipient.toFixed(0)} mg excipient)
        </text>
      </svg>
      <p className="text-sm text-slate-700">
        Highlighted segment: powder mass equivalent to{' '}
        <strong>{requiredActive} mg</strong> active drug ≈{' '}
        <strong className="text-orange-calc">{requiredPowder.toFixed(2)} mg</strong>{' '}
        powder.
      </p>
    </div>
  )
}