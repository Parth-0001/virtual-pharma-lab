import { motion } from 'framer-motion'
import type { ConcentrationUnit } from '../../types/experiment'
import { finiteNum, formatNum } from '../../utils/numbers'

export function DilutionVessel({
  volumeMl,
  drugMg,
  displayConc,
  unit,
  context,
}: {
  volumeMl: number
  drugMg: number
  displayConc: number
  unit: ConcentrationUnit
  context: string
}) {
  const vol = finiteNum(volumeMl)
  const conc = finiteNum(displayConc)
  const fill = Math.min(100, Math.max(15, (vol / 100) * 80 + 20))

  return (
    <div className="flex flex-col items-center gap-4 md:flex-row md:items-end">
      <svg viewBox="0 0 100 140" className="h-40 w-28" aria-hidden>
        <path
          d="M30 20 L30 50 L20 120 Q20 130 50 130 Q80 130 80 120 L70 50 L70 20 Z"
          fill="#f1f5f9"
          stroke="#0f2744"
          strokeWidth="2"
        />
        <motion.rect
          x="24"
          initial={{ height: 0, y: 125 }}
          animate={{ height: fill, y: 125 - fill }}
          transition={{ duration: 0.5 }}
          width="52"
          rx="2"
          fill="url(#liquid)"
          opacity={0.85}
        />
        <defs>
          <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>
        <text x="50" y="75" textAnchor="middle" fontSize="9" fill="#0f2744">
          {vol} mL
        </text>
      </svg>
      <div className="text-left">
        <p className="text-xs uppercase text-slate-500">Powder / solute</p>
        <p className="text-lg font-semibold text-navy">{drugMg} mg</p>
        <p className="mt-2 text-xs uppercase text-slate-500">Theoretical concentration</p>
        <p className="text-xl font-bold text-orange-calc">
          {formatNum(conc, 3)} {unit}
        </p>
        <p className="mt-2 max-w-xs text-xs text-slate-500">{context}</p>
      </div>
    </div>
  )
}