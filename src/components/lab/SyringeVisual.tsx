import { motion } from 'framer-motion'
import { finiteNum, formatNum } from '../../utils/numbers'

const MAX_DISPLAY_ML = 3

export function SyringeVisual({
  volumeMl,
  concentrationMgPerMl,
  enabled,
}: {
  volumeMl: number | null
  concentrationMgPerMl: number
  enabled: boolean
}) {
  const displayVol = finiteNum(volumeMl ?? 0)
  const conc = finiteNum(concentrationMgPerMl)
  const fillPercent = enabled
    ? Math.min(100, (displayVol / MAX_DISPLAY_ML) * 100)
    : 0

  return (
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-end">
      <svg viewBox="0 0 140 56" className="h-16 w-48" aria-hidden>
        <rect x="8" y="18" width="70" height="22" rx="4" fill="#f1f5f9" stroke="#0f2744" strokeWidth="1.5" />
        {enabled && (
          <motion.rect
            x="12"
            height="14"
            y={26 - (fillPercent / 100) * 10}
            width={Math.max(4, (fillPercent / 100) * 62)}
            rx="2"
            fill="#0d9488"
            initial={{ width: 0 }}
            animate={{ width: Math.max(4, (fillPercent / 100) * 62) }}
            transition={{ duration: 0.4 }}
          />
        )}
        {[1, 2, 3].map((tick) => (
          <line
            key={tick}
            x1={12 + tick * 20}
            x2={12 + tick * 20}
            y1="16"
            y2="42"
            stroke="#94a3b8"
            strokeWidth="0.5"
          />
        ))}
        <path d="M78 28 L110 28 L118 22 L118 34 L110 28" fill="#cbd5e1" stroke="#64748b" />
        <text x="40" y="32" textAnchor="middle" fontSize="8" fill="#0f2744">
          {enabled ? `${formatNum(displayVol, 2)} mL` : '—'}
        </text>
      </svg>
      <motion.div
        className={`max-w-[200px] rounded-lg border px-3 py-2 text-xs ${
          enabled
            ? 'border-teal/40 bg-teal/5 text-navy'
            : 'border-slate-300 bg-slate-100 text-slate-500'
        }`}
      >
        {enabled ? (
          <>
            <p className="font-semibold">Theoretical volume</p>
            <p className="text-lg font-bold text-orange-calc">
              {formatNum(displayVol, 4)} mL
            </p>
            <p className="mt-1">
              @ {formatNum(conc, 3)} mg/mL
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">Syringe readout disabled</p>
            <p className="mt-1">
              Administration volume unavailable: injectable formulation requires
              verification.
            </p>
          </>
        )}
      </motion.div>
    </div>
  )
}